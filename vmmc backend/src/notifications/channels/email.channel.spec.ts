import { ConfigService } from '@nestjs/config'
import { EmailChannel } from './email.channel'

describe('EmailChannel production fallback', () => {
  it('returns a failed delivery instead of using the development fallback in production', async () => {
    const configService = {
      get: jest.fn((key: string) => key === 'NODE_ENV' ? 'production' : undefined),
    } as unknown as ConfigService
    const channel = new EmailChannel(configService)

    await expect(channel.send('employee@example.test', 'Sign-in code', 'secret code 123456'))
      .resolves.toEqual({ status: 'FAILED', providerRef: null, retryCount: 0 })
  })
})
