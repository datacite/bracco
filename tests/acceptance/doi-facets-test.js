import { A } from '@ember/array';
import { module, test } from 'qunit';
import { setupApplicationTest } from 'ember-qunit';
import { click, currentURL, visit } from '@ember/test-helpers';
import EmberObject from '@ember/object';

module('Acceptance | DOI facets', function (hooks) {
  setupApplicationTest(hooks);

  hooks.beforeEach(function () {
    this.owner.lookup('service:current-user').setProperties({
      role_id: 'client_admin',
      client_id: 'test.repo'
    });

    const store = this.owner.lookup('service:store');
    store.findRecord = async () =>
      EmberObject.create({
        id: 'test.repo',
        symbol: 'TEST.REPO',
        name: 'Test'
      });
    store.query = async (type, params) => {
      this.request = params;
      return Object.assign(A(), {
        query: params,
        meta: { states: [{ id: 'registered', title: 'Registered', count: 1 }] }
      });
    };
  });

  for (const clear of [false, true]) {
    test(`${clear ? 'clearing' : 'applying'} a facet returns to the first page`, async function (assert) {
      const path = '/repositories/test.repo/dois?page=3&size=10&query=water';
      await visit(clear ? path + '&state=registered' : path);
      assert.strictEqual(this.request.page.number, 3);
      await click(
        clear
          ? '[aria-label="Clear State filter"]'
          : '[aria-label="Filter DOIs by State Registered"]'
      );
      assert.strictEqual(this.request.page.number, 1);
      assert.strictEqual(this.request.page.size, 10);
      assert.strictEqual(this.request.query, 'water');
      assert.strictEqual(this.request.state, clear ? null : 'registered');
      assert.false(currentURL().includes('page=3'));
    });
  }
});
