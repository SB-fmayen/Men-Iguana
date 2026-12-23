import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { AGENCIES, AGENCY_LIST } from '@/lib/agencies';
import { getAllowedAgencyIds, isAdminAgencyAllowed, resolveAdminAgency, updateAgencyAssignment } from '@/lib/admin-agency-access';

const amatitlan = AGENCIES.amatitlan.id;
const pacaya = AGENCIES.sanVicente.id;
const email = 'admin@example.com';

test('a Pacaya administrator enters Pacaya even if the browser selected Amatitlán', () => {
  const assignments = updateAgencyAssignment([], email, pacaya, true);
  const allowed = getAllowedAgencyIds(false, assignments, ' ADMIN@EXAMPLE.COM ');
  assert.deepEqual(allowed, [pacaya]);
  assert.equal(resolveAdminAgency(allowed, amatitlan), pacaya);
  assert.equal(isAdminAgencyAllowed(allowed, amatitlan), false);
  assert.equal(isAdminAgencyAllowed(allowed, pacaya), true);
});

test('a different email or a legacy account without an assignment cannot access any agency', () => {
  const assignments = updateAgencyAssignment([], email, pacaya, true);
  for (const allowed of [getAllowedAgencyIds(false, assignments, 'other@example.com'), getAllowedAgencyIds(false, undefined, email)]) {
    assert.deepEqual(allowed, []);
    assert.equal(resolveAdminAgency(allowed, amatitlan), null);
    assert.equal(isAdminAgencyAllowed(allowed, pacaya), false);
  }
});

test('the superadmin can enter every configured agency', () => {
  const allowed = getAllowedAgencyIds(true, [], email);
  assert.deepEqual(allowed, AGENCY_LIST.map((agency) => agency.id));
  assert.equal(resolveAdminAgency(allowed, pacaya), pacaya);
  assert.equal(isAdminAgencyAllowed(allowed, 'invalid-agency'), false);
});

test('agency assignments are independent, idempotent and revocable', () => {
  const assignments = updateAgencyAssignment([], email, amatitlan, true);
  const both = updateAgencyAssignment(assignments, email, pacaya, true);
  assert.deepEqual(updateAgencyAssignment(both, email, pacaya, true), both);
  assert.deepEqual(getAllowedAgencyIds(false, both, email), [amatitlan, pacaya]);
  const onlyPacaya = updateAgencyAssignment(both, email, amatitlan, false);
  assert.deepEqual(getAllowedAgencyIds(false, onlyPacaya, email), [pacaya]);
  assert.deepEqual(updateAgencyAssignment(onlyPacaya, email, pacaya, false), []);
});
