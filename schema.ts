/**
 * HTTP target environment for making external HTTP requests.
 */
const HTTP = new TargetEnvSchema({
  name: 'HTTP',
  description:
    'A target environment for making HTTP requests to external endpoints',
  version: '0.1.0',
})

export default HTTP
