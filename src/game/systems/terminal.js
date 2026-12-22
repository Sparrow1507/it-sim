// A small simulated Windows command line.
// It does NOT run real commands. It changes a fake "machine" object so tickets can be checked.

export const DEFAULT_MACHINE = {
  hostname: 'WKS-0142',
  domain: 'corp.local',
  linkUp: true,
  ip: '192.168.1.57',
  mask: '255.255.255.0',
  gateway: '192.168.1.1',
  dns: '192.168.1.10',
  pingInternet: false,
  pingGateway: false,
  traced: false,
  dnsStale: false,
  dnsFlushed: false,
  resolved: false,
  accounts: ['Administrator'],
  groups: { Users: ['Administrator'], Administrators: ['Administrator'], Finance: [], HR: [], Sales: [], Support: [] },
  services: {
    Spooler: { state: 'RUNNING', start: 'auto' },
    W32Time: { state: 'RUNNING', start: 'auto' },
    wuauserv: { state: 'RUNNING', start: 'auto' },
  },
};

export function isIp(s) {
  if (typeof s !== 'string' || !/^\d{1,3}(\.\d{1,3}){3}$/.test(s)) return false;
  return s.split('.').every((o) => Number(o) >= 0 && Number(o) <= 255);
}

function toInt(ip) {
  return ip.split('.').reduce((acc, o) => acc * 256 + Number(o), 0);
}

export function sameSubnet(a, b, mask) {
  if (!isIp(a) || !isIp(b) || !isIp(mask)) return false;
  const m = toInt(mask);
  return ((toInt(a) & m) >>> 0) === ((toInt(b) & m) >>> 0);
}

export function hasValidIp(m) {
  return !!m.ip && isIp(m.ip) && !m.ip.startsWith('169.254') && m.ip !== '0.0.0.0' && m.linkUp;
}

// Returns a human-readable problem with the IPv4 settings, or null if they are fine.
export function networkProblem(m) {
  if (!isIp(m.ip)) return 'IP address is not valid.';
  if (!isIp(m.mask)) return 'Subnet mask is not valid.';
  if (!isIp(m.gateway)) return 'Default gateway is not valid.';
  const last = Number(m.ip.split('.')[3]);
  if (last === 0 || last === 255) return 'Host address cannot end in .0 or .255.';
  if (m.ip === m.gateway) return 'IP address cannot be the same as the gateway.';
  if (!sameSubnet(m.ip, m.gateway, m.mask)) return 'Gateway is not in the same subnet as the IP address.';
  return null;
}

// Password rule: 8+ characters, a digit and a symbol.
export function passwordProblem(pw) {
  if (!pw || pw.length < 8) return 'Password must be at least 8 characters.';
  if (!/\d/.test(pw)) return 'Password must contain a number.';
  if (!/[^A-Za-z0-9]/.test(pw)) return 'Password must contain a symbol like ! or @.';
  return null;
}

const INTRANET_NEW = '192.168.1.20';
const INTRANET_OLD = '10.0.0.99';

function replyLines(addr, ttl) {
  return [0, 1, 2, 3].map(() => `Reply from ${addr}: bytes=32 time=${ttl === 64 ? '<1' : '14'}ms TTL=${ttl}`);
}

function ping(target, m) {
  if (!m.linkUp) return { lines: ['PING: transmit failed. General failure. (Media disconnected)'], machine: m };
  let addr = target;
  let shown = target;
  let next = m;
  if (!isIp(target)) {
    if (!/\.corp\.local$/i.test(target)) {
      return { lines: [`Ping request could not find host ${target}. Please check the name and try again.`], machine: m };
    }
    const stale = m.dnsStale && !m.dnsFlushed;
    addr = stale ? INTRANET_OLD : INTRANET_NEW;
    shown = `${target} [${addr}]`;
    if (stale) {
      return {
        lines: ['', `Pinging ${shown} with 32 bytes of data:`, 'Request timed out.', 'Request timed out.', 'Request timed out.', 'Request timed out.', '', `Ping statistics for ${addr}:`, '    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),'],
        machine: m,
      };
    }
    next = { ...m, resolved: true };
  }
  const head = ['', `Pinging ${shown} with 32 bytes of data:`];
  const stats = ['', `Ping statistics for ${addr}:`, '    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),'];
  if (!hasValidIp(m)) return { lines: [...head, 'Destination host unreachable.', 'Destination host unreachable.'], machine: m };
  const local = sameSubnet(m.ip, addr, m.mask);
  if (addr === m.gateway) {
    if (!local) return { lines: [...head, 'Destination host unreachable.'], machine: m };
    return { lines: [...head, ...replyLines(addr, 64), ...stats], machine: { ...next, pingGateway: true } };
  }
  if (local) return { lines: [...head, ...replyLines(addr, 64), ...stats], machine: next };
  // Remote address: needs a reachable gateway.
  if (!isIp(m.gateway) || !sameSubnet(m.ip, m.gateway, m.mask)) return { lines: [...head, 'Request timed out.', 'Request timed out.'], machine: m };
  const isPublic = addr === '8.8.8.8' || addr === '1.1.1.1';
  return { lines: [...head, ...replyLines(addr, 117), ...stats], machine: isPublic ? { ...next, pingInternet: true } : next };
}

function findKey(obj, name) {
  return Object.keys(obj).find((k) => k.toLowerCase() === String(name || '').toLowerCase()) || null;
}

// Runs one command typed in the terminal. Returns new machine state + output lines.
export function executeCommand(raw, machine) {
  const text = (raw || '').trim();
  const result = { lines: [], machine, mistake: false, mistakeReason: '', clear: false };
  if (!text) return result;

  const parts = text.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const args = parts.slice(1);
  const lower = args.map((a) => a.toLowerCase());
  let m = machine;

  switch (cmd) {
    case 'help':
      result.lines = [
        'Supported commands:',
        '  help, cls, whoami, hostname, ver, systeminfo, gpupdate /force',
        '  ipconfig [/all | /release | /renew | /flushdns]',
        '  ping <address or name>      tracert <address>      nslookup <name>',
        '  netsh interface show interface',
        '  netsh interface set interface Ethernet enable|disable',
        '  net user                    net user <name> <password> /add',
        '  net localgroup              net localgroup <group> <name> /add',
        '  sc query|start|stop|qc <service>      sc config <service> start= auto',
      ];
      break;
    case 'cls':
    case 'clear':
      result.clear = true;
      break;
    case 'whoami':
      result.lines = [`${m.domain.split('.')[0]}\\employee`];
      break;
    case 'hostname':
      result.lines = [m.hostname];
      break;
    case 'ver':
      result.lines = ['', 'Microsoft Windows [Version 10.0.26100.1742]'];
      break;
    case 'systeminfo':
      result.lines = [`Host Name:                 ${m.hostname}`, 'OS Name:                   Microsoft Windows 11 Pro', 'OS Version:                10.0.26100 Build 26100', `Domain:                    ${m.domain}`, 'Total Physical Memory:     16,384 MB'];
      break;
    case 'gpupdate':
      result.lines = ['Updating policy...', '', 'Computer Policy update has completed successfully.', 'User Policy update has completed successfully.'];
      break;
    case 'echo':
      result.lines = [args.join(' ')];
      break;
    case 'ipconfig': {
      if (lower.includes('/flushdns')) {
        m = { ...m, dnsFlushed: true };
        result.lines = ['', 'Windows IP Configuration', '', 'Successfully flushed the DNS Resolver Cache.'];
      } else if (lower.includes('/release')) {
        m = { ...m, ip: '0.0.0.0', gateway: '' };
        result.lines = ['', 'Windows IP Configuration', '', 'Ethernet adapter Ethernet:', '', '   IP address released.'];
      } else if (lower.includes('/renew')) {
        if (!m.linkUp) {
          result.lines = ['An error occurred while renewing interface Ethernet : The media is disconnected.'];
        } else {
          m = { ...m, ip: '192.168.1.57', mask: '255.255.255.0', gateway: '192.168.1.1', dns: '192.168.1.10' };
          result.lines = ['', 'Windows IP Configuration', '', 'Ethernet adapter Ethernet:', '', '   IP address renewed from DHCP server 192.168.1.10.', '   IPv4 Address. . . . . . . . . . . : 192.168.1.57'];
        }
      } else {
        result.lines = [
          '',
          'Windows IP Configuration',
          '',
          'Ethernet adapter Ethernet:',
          '',
          ...(m.linkUp ? [] : ['   Media State . . . . . . . . . . . : Media disconnected']),
          `   Connection-specific DNS Suffix  . : ${m.domain}`,
          `   IPv4 Address. . . . . . . . . . . : ${m.ip}`,
          `   Subnet Mask . . . . . . . . . . . : ${m.mask}`,
          `   Default Gateway . . . . . . . . . : ${m.gateway || ''}`,
        ];
        if (lower.includes('/all')) result.lines.push(`   DNS Servers . . . . . . . . . . . : ${m.dns}`, '   DHCP Enabled. . . . . . . . . . . : Yes');
      }
      break;
    }
    case 'ping': {
      if (!args[0]) {
        result.lines = ['Usage: ping <address or name>'];
        break;
      }
      const r = ping(args[0], m);
      result.lines = r.lines;
      m = r.machine;
      break;
    }
    case 'nslookup': {
      if (!args[0]) {
        result.lines = ['Usage: nslookup <name>'];
        break;
      }
      if (!m.linkUp || !hasValidIp(m)) {
        result.lines = ['DNS request timed out.', '    timeout was 2 seconds.'];
        break;
      }
      if (/\.corp\.local$/i.test(args[0])) {
        result.lines = ['Server:  dns01.corp.local', `Address:  ${m.dns}`, '', `Name:    ${args[0]}`, `Address:  ${INTRANET_NEW}`];
      } else {
        result.lines = ['Server:  dns01.corp.local', `Address:  ${m.dns}`, '', `*** dns01.corp.local can't find ${args[0]}: Non-existent domain`];
      }
      break;
    }
    case 'tracert': {
      const target = args[0];
      if (!target) {
        result.lines = ['Usage: tracert <address>'];
        break;
      }
      if (!m.linkUp) {
        result.lines = [`Unable to resolve target system name ${target}. (Media disconnected)`];
        break;
      }
      if (!hasValidIp(m) || !sameSubnet(m.ip, m.gateway, m.mask)) {
        result.lines = [`Tracing route to ${target} over a maximum of 30 hops:`, '  1     *        *        *     Request timed out.'];
        break;
      }
      result.lines = [`Tracing route to ${target} over a maximum of 30 hops:`, '', `  1    <1 ms    <1 ms    <1 ms  ${m.gateway}`, '  2     6 ms     5 ms     6 ms  100.64.0.1', `  3    12 ms    11 ms    12 ms  ${target}`, '', 'Trace complete.'];
      m = { ...m, traced: true };
      break;
    }
    case 'netsh': {
      const joined = lower.join(' ');
      if (joined.includes('set') && joined.includes('enable')) {
        m = { ...m, linkUp: true };
        result.lines = ['Ok.'];
      } else if (joined.includes('set') && joined.includes('disable')) {
        m = { ...m, linkUp: false };
        result.lines = ['Ok.'];
      } else {
        result.lines = [
          'Admin State    State          Type             Interface Name',
          '-------------------------------------------------------------------------',
          `${m.linkUp ? 'Enabled ' : 'Disabled'}       ${m.linkUp ? 'Connected   ' : 'Disconnected'}   Dedicated        Ethernet`,
        ];
      }
      break;
    }
    case 'net': {
      const sub = lower[0];
      if (sub === 'user' || sub === 'users') {
        if (args.length <= 1) {
          result.lines = ['', `User accounts for \\\\${m.hostname}`, '', '-------------------------------------------------------------------------------', m.accounts.join('    '), 'The command completed successfully.'];
          break;
        }
        const name = args[1];
        if (lower.includes('/add')) {
          const pw = args[2] && !args[2].startsWith('/') ? args[2] : '';
          const problem = passwordProblem(pw);
          if (problem) {
            result.mistake = true;
            result.mistakeReason = problem;
            result.lines = ['The password does not meet the password policy requirements.', problem];
            break;
          }
          if (m.accounts.includes(name)) {
            result.lines = ['The account already exists.'];
            break;
          }
          m = { ...m, accounts: [...m.accounts, name], groups: { ...m.groups, Users: [...m.groups.Users, name] } };
          result.lines = ['The command completed successfully.'];
        } else if (m.accounts.includes(name)) {
          const member = Object.keys(m.groups).filter((g) => m.groups[g].includes(name));
          result.lines = [`User name                    ${name}`, 'Account active               Yes', `Local Group Memberships      ${member.map((g) => '*' + g).join(' ')}`, 'The command completed successfully.'];
        } else {
          result.lines = ['The user name could not be found.', '', 'More help is available by typing NET HELPMSG 2221.'];
        }
      } else if (sub === 'localgroup') {
        if (args.length === 1) {
          result.lines = ['', `Aliases for \\\\${m.hostname}`, '', '-------------------------------------------------------------------------------', ...Object.keys(m.groups).map((g) => '*' + g), 'The command completed successfully.'];
          break;
        }
        const group = findKey(m.groups, args[1]);
        if (!group) {
          result.lines = ['The specified local group does not exist.'];
          break;
        }
        const name = args[2];
        if (!name) {
          result.lines = [`Alias name     ${group}`, '', 'Members', '-------------------------------------------------------------------------------', ...(m.groups[group].length ? m.groups[group] : ['(none)']), 'The command completed successfully.'];
          break;
        }
        if (!lower.includes('/add')) {
          result.lines = ['Usage: net localgroup <group> <username> /add'];
          break;
        }
        if (!m.accounts.includes(name)) {
          result.lines = ['There is no such global user or group: ' + name];
          break;
        }
        if (!m.groups[group].includes(name)) m = { ...m, groups: { ...m.groups, [group]: [...m.groups[group], name] } };
        result.lines = ['The command completed successfully.'];
      } else {
        result.lines = ['The syntax of this command is incorrect. Try: net user'];
      }
      break;
    }
    case 'sc': {
      const sub = lower[0];
      const svc = findKey(m.services, args[1]);
      if (!svc) {
        result.lines = ['[SC] OpenService FAILED 1060:', '', 'The specified service does not exist as an installed service.'];
        break;
      }
      const info = m.services[svc];
      const stateLine = (st) => `        STATE              : ${st === 'RUNNING' ? '4  RUNNING' : '1  STOPPED'}`;
      if (sub === 'query') {
        result.lines = ['', `SERVICE_NAME: ${svc}`, '        TYPE               : 10  WIN32_OWN_PROCESS', stateLine(info.state)];
      } else if (sub === 'qc') {
        result.lines = ['[SC] QueryServiceConfig SUCCESS', '', `SERVICE_NAME: ${svc}`, `        START_TYPE         : ${info.start === 'auto' ? '2   AUTO_START' : '3   DEMAND_START'}`];
      } else if (sub === 'start') {
        m = { ...m, services: { ...m.services, [svc]: { ...info, state: 'RUNNING' } } };
        result.lines = ['', `SERVICE_NAME: ${svc}`, stateLine('RUNNING')];
      } else if (sub === 'stop') {
        m = { ...m, services: { ...m.services, [svc]: { ...info, state: 'STOPPED' } } };
        result.lines = ['', `SERVICE_NAME: ${svc}`, stateLine('STOPPED')];
      } else if (sub === 'config') {
        const rest = args.slice(2).join(' ').toLowerCase();
        if (/start=\s*auto/.test(rest)) {
          m = { ...m, services: { ...m.services, [svc]: { ...info, start: 'auto' } } };
          result.lines = ['[SC] ChangeServiceConfig SUCCESS'];
        } else {
          result.lines = ['[SC] ChangeServiceConfig FAILED. Use: sc config ' + svc + ' start= auto'];
        }
      } else {
        result.lines = ['Usage: sc query|qc|start|stop <service>   or   sc config <service> start= auto'];
      }
      break;
    }
    default:
      result.lines = [`'${parts[0]}' is not recognized as an internal or external command,`, 'operable program or batch file.'];
  }

  result.machine = m;
  return result;
}
