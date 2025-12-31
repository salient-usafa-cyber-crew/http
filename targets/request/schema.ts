/**
 * HTTP Request target for making external HTTP requests with configurable
 * method, URL, headers, and body.
 */
const HTTPRequest = new TargetSchema({
  _id: 'http-request',
  name: 'HTTP Request',
  description: 'Send an HTTP request to an external endpoint',
  script: async (context) => {
    const { method, url, headers, body, outputSuccess } = context.effect.args

    // Validate URL
    if (typeof url !== 'string' || !url.trim()) {
      throw new Error('Invalid URL: URL must be a non-empty string')
    }

    // Validate method
    if (typeof method !== 'string') {
      throw new Error('Invalid method: Method must be a string')
    }

    // Parse headers if provided
    let parsedHeaders: Record<string, string> = {}
    if (headers && typeof headers === 'string' && headers.trim()) {
      try {
        parsedHeaders = JSON.parse(headers)
        if (typeof parsedHeaders !== 'object' || Array.isArray(parsedHeaders)) {
          throw new Error('Headers must be a JSON object')
        }
      } catch (error) {
        throw new Error(
          `Invalid headers JSON: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`,
        )
      }
    }

    // Parse body if provided
    let parsedBody: any = undefined
    if (body && typeof body === 'string' && body.trim()) {
      try {
        parsedBody = JSON.parse(body)
      } catch (error) {
        throw new Error(
          `Invalid body JSON: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`,
        )
      }
    }

    // Make the HTTP request
    try {
      const upperMethod = method.toUpperCase()
      // GET and HEAD methods cannot have a body
      const shouldIncludeBody = upperMethod !== 'GET' && upperMethod !== 'HEAD'

      const response = await fetch(url, {
        method: upperMethod,
        headers: parsedHeaders,
        body:
          shouldIncludeBody && parsedBody !== undefined
            ? JSON.stringify(parsedBody)
            : undefined,
      })

      // Log the response status for debugging
      console.log(
        `HTTP ${upperMethod} request to ${url} completed with status ${response.status}`,
      )

      // Send output message if toggle is enabled
      if (outputSuccess === true) {
        context.sendOutput(
          `✅ HTTP ${upperMethod} request sent successfully\nURL: ${url}\nStatus: ${response.status}`,
        )
      }
    } catch (error) {
      throw new Error(
        `HTTP request failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      )
    }
  },
  args: [
    {
      _id: 'method',
      name: 'HTTP Method',
      type: 'dropdown',
      required: true,
      default: { _id: 'get', name: 'GET', value: 'GET' },
      groupingId: 'request',
      tooltipDescription: 'The HTTP method to use for the request',
      options: [
        { _id: 'get', name: 'GET', value: 'GET' },
        { _id: 'post', name: 'POST', value: 'POST' },
        { _id: 'put', name: 'PUT', value: 'PUT' },
        { _id: 'patch', name: 'PATCH', value: 'PATCH' },
        { _id: 'delete', name: 'DELETE', value: 'DELETE' },
        { _id: 'head', name: 'HEAD', value: 'HEAD' },
        { _id: 'options', name: 'OPTIONS', value: 'OPTIONS' },
      ],
    },
    {
      _id: 'url',
      name: 'URL',
      type: 'string',
      required: true,
      default: 'https://api.example.com/endpoint',
      groupingId: 'request',
      tooltipDescription: 'The full URL of the endpoint to request',
    },
    {
      _id: 'headers',
      name: 'Headers',
      type: 'large-string',
      required: true,
      default: '{\n  "Content-Type": "application/json"\n}',
      groupingId: 'request',
      tooltipDescription:
        'Request headers as JSON (e.g., {"Content-Type": "application/json"})',
    },
    {
      _id: 'body',
      name: 'Body',
      type: 'large-string',
      required: true,
      default: '{}',
      groupingId: 'request',
      tooltipDescription: 'Request body as JSON',
    },
    {
      _id: 'outputSuccess',
      name: 'Output Success Message',
      type: 'boolean',
      groupingId: 'output',
      tooltipDescription:
        'Enable to send a success message to the output panel when the request completes',
    },
  ],
})

export default HTTPRequest
