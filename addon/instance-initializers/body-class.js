/* eslint-disable ember/no-get, ember/no-observers, prettier/prettier */
import { getOwner } from '@ember/application';
import { observer, set } from '@ember/object';
import { on } from '@ember/object/evented';
import Route from '@ember/routing/route';
import { addClass, removeClass } from '../util/bodyClass';

export function initialize() {
  Route.reopen({
    classNames: [],
    bodyClasses: null,

    init() {
      this._super(...arguments);

      set(this, 'bodyClasses', []);
    },

    _getRouteDepthClasses() {
      let routeParts = this.get('routeName').split('.');
      let routeDepthClasses = routeParts.slice(0);
      let currentSelector = [];

      routeParts.forEach((part) => {
        currentSelector.push(part);

        routeDepthClasses.push(currentSelector.join(`-`));
      });

      return routeDepthClasses;
    },

    addClasses: on('activate', function () {
      this._setClassNamesOnBodyElement();
    }),

    _setClassNamesOnBodyElement() {
      const { body } = getOwner(this).lookup('service:-document');
      ['bodyClasses', 'classNames'].forEach((classes) => {
        this.get(classes).forEach(function (klass) {
          addClass(body, klass);
        });
      });

      this._getRouteDepthClasses().forEach((depthClass) => {
        addClass(body, depthClass);
      });
    },

    updateClasses: observer('bodyClasses.[]', 'classNames.[]', function () {
      const { body } = getOwner(this).lookup('service:-document');

      ['bodyClasses', 'classNames'].forEach((classes) => {
        this.get(classes).forEach(function (klass) {
          removeClass(body, klass);
        });
      });

      this._setClassNamesOnBodyElement();
    }),

    removeClasses: on('deactivate', function () {
      // for some reason we're getting deactivate called too early and it's
      // removing the classes in fastboot only.
      if (typeof FastBoot !== 'undefined') {
        return;
      }
      const { body } = getOwner(this).lookup('service:-document');

      ['bodyClasses', 'classNames'].forEach((classes) => {
        this.get(classes).forEach(function (klass) {
          removeClass(body, klass);
        });
      });

      this._getRouteDepthClasses().forEach((depthClass) => {
        removeClass(body, depthClass);
      });
    }),
  });
}

export default {
  name: 'body-class',
  initialize: initialize,
};
