import JSONAPISerializer from '@ember-data/serializer/json-api';

export default JSONAPISerializer.extend({
  serialize(snapshot) {
    let json = this._super(...arguments);

    if (snapshot.adapterOptions?.passwordInputOnly) {
      json.data.attributes = {
        passwordInput: json.data.attributes.passwordInput
      };
    }

    return json;
  },
  keyForAttribute(key) {
    return key;
  },
  normalizeFindRecordResponse(store, primaryModelClass, payload) {
    payload.data.attributes.meta = payload.meta || {};

    return this._super.apply(this, arguments);
  },
  modelNameFromPayloadKey(modelName) {
    if (modelName === 'clients') {
      return this._super('repositories');
    } else {
      return this._super(...arguments);
    }
  }
});
