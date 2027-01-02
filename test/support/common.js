import {expect} from 'chai';

const falsyReasons = [undefined, null, false, 0, ''];

function describeReason(reason) {
  return typeof reason === 'string' ? `'${reason}'` : String(reason);
}

// `notifier(promise, callback)` should route `promise` through a `notify(callback)` call.
export function shouldNotifyFalsyRejection(notifier) {
  for (const reason of falsyReasons) {
    it(`should fail the test when rejected with ${describeReason(reason)}`, (done) => {
      notifier(Promise.reject(reason), (err) => {
        try {
          expect(err).to.be.an.instanceOf(Error);
          expect(err.message).to.include('Promise rejected with');
          expect(err).to.have.property('cause', reason);
          done();
        } catch (assertionError) {
          done(assertionError);
        }
      });
    });
  }
}

export function shouldPass(promiseProducer) {
  it('should return a fulfilled promise', (done) => {
    promiseProducer().then(
      () => done(),
      (reason) =>
        done(
          new Error(
            `Expected promise to be fulfilled but it was rejected with ${reason.stack}`
          )
        )
    );
  });
}

export function shouldFail(options) {
  const promiseProducer = options.op;
  const desiredMessageSubstring = options.message;
  const nonDesiredMessageSubstring = options.notMessage;

  it('should return a promise rejected with an assertion error', (done) => {
    promiseProducer()
      .then(
        () => {
          throw new Error(
            'Expected promise to be rejected with an assertion error, but it was fulfilled'
          );
        },
        (reason) => {
          if (
            Object(reason) !== reason ||
            reason.constructor.name !== 'AssertionError'
          ) {
            throw new Error(
              `Expected promise to be rejected with an AssertionError but it was rejected ` +
                `with ${reason}`
            );
          }

          if (
            desiredMessageSubstring &&
            !reason.message.includes(desiredMessageSubstring)
          ) {
            throw new Error(
              `Expected promise to be rejected with an AssertionError containing ` +
                `"${desiredMessageSubstring}" but it was rejected with ${reason}`
            );
          }

          if (
            nonDesiredMessageSubstring &&
            reason.message.includes(nonDesiredMessageSubstring)
          ) {
            throw new Error(
              `Expected promise to be rejected with an AssertionError not containing ` +
                `"${nonDesiredMessageSubstring}" but it was rejected with ${reason}`
            );
          }
        }
      )
      .then(done, done);
  });
}
