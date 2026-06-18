const Eureka = require('eureka-js-client').Eureka;

function registerWithEureka(port) {
  const eurekaHost = process.env.EUREKA_HOST || 'eureka-server';
  const eurekaPort = process.env.EUREKA_PORT || 8761;
  const hostName = process.env.EUREKA_INSTANCE_HOSTNAME || 'notification-service';
  const baseUrl = `http://${hostName}:${port}`;

  const client = new Eureka({
    instance: {
      app: 'NOTIFICATION-SERVICE',
      instanceId: `${hostName}:${port}`,
      hostName,
      ipAddr: hostName,
      statusPageUrl: `${baseUrl}/api/notifications/health`,
      healthCheckUrl: `${baseUrl}/api/notifications/health`,
      homePageUrl: baseUrl,
      port: {
        $: port,
        '@enabled': 'true'
      },
      vipAddress: 'notification-service',
      dataCenterInfo: {
        '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
        name: 'MyOwn'
      }
    },
    eureka: {
      host: eurekaHost,
      port: eurekaPort,
      servicePath: '/eureka/apps/'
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
