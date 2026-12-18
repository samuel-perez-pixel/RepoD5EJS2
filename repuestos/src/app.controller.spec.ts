import { strict as assert } from 'node:assert';
import { describe, beforeEach, it } from 'node:test';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(() => {
    appController = new AppController(new AppService());
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      assert.equal(appController.getHello(), 'Hello World!');
    });
  });
});

