const Eureka = require('eureka-js-client').Eureka;

function registerWithEureka(port) {
  const eurekaUrl = process.env.EUREKA_URL || 'http://localhost:8761/eureka/';
  const hostName = process.env.EUREKA_INSTANCE_HOSTNAME || 'localhost';

  const client = new Eureka({
    instance: {
      app: 'NOTIFICATION-SERVICE',
      hostName,
      ipAddr: hostName,
      port: { $: port, '@enabled': true },
      vipAddress: 'notification-service',
      dataCenterInfo: {
        '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
        name: 'MyOwn'
      }
    },
    eureka: {
      serviceUrls: {
        default: [eurekaUrl]
      }
    }
  });

  client.start((err) => {
    if (err) {
      console.error('[Eureka] Erreur enregistrement:', err.message);
    } else {
      console.log('[Eureka] notification-service enregistré');
    }
  });

  return client;
}

module.exports = { registerWithEureka };
