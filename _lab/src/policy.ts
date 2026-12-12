export type Stage = 0 | 1 | 2 | 3;
export const names = [
  'Microsoft 365',
  'Salesforce',
  'NetSuite',
  'Main entrance',
  'Sales floor',
  'Finance floor',
  'Server room',
];
export const titles = [
  'Maya joins Sales.',
  'Maya moves to Finance.',
  'Transfer verified.',
  'Maya leaves Secora.',
];
export const roles = ['Sales associate', 'Finance analyst', 'Finance analyst', 'Former employee'];
export const info = [
  'Maya needs email and Salesforce. Test each app to see how she gets access. Can you find a redundant permission?',
  'Her Sales group membership ended, but Salesforce still opens. Test it to find out why.',
  'Maya has the access her new job requires. Check that Salesforce is blocked and NetSuite still works.',
  'The account is disabled and sessions have been revoked in this simulation. Verify that no app or office door still grants access.',
];
export const actions = ['Move to Finance', 'Remove direct grant', 'Offboard Maya', 'Replay from day one'];
export const history = [
  'Account created. Sales group and a separate Salesforce grant assigned.',
  'Sales group removed. Finance group assigned. Direct grant still present.',
  'Direct Salesforce grant removed and access rechecked.',
  'Sign-in blocked. Sessions revoked. Group memberships and pass disabled.',
];
export function check(n: Stage, i: number) {
  const active = n !== 3,
    sales = n === 0,
    finance = n === 1 || n === 2;
  const direct = n === 0 || n === 1;
  const required = [active, sales, finance, active, sales, finance, false][i];
  const allowed = active && (i === 1 ? direct || sales : required);
  const reason = !active
    ? 'Offboarding disabled both sign-in and the physical pass.'
    : [
        'All employees get Microsoft 365 through the All Staff group.',
        sales
          ? 'The Sales group and a separate direct grant both allow access.'
          : direct
            ? 'A direct grant still allows access after the Sales group was removed.'
            : 'The direct grant is gone and Maya is no longer in Sales.',
        finance ? 'The Finance group grants NetSuite.' : 'NetSuite requires Finance membership.',
        'All active employees can enter the main office.',
        sales ? 'Sales membership permits entry.' : 'Finance staff do not have Sales floor access.',
        finance ? 'Finance membership permits entry.' : 'Sales staff do not have Finance floor access.',
        'Only authorized data center staff may enter.',
      ][i];
  return { allowed, unexpected: required !== allowed, reason, verdict: allowed ? 'Allowed' : 'Denied' };
}
