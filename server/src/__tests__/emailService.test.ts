import nodemailer from 'nodemailer';
import { sendVerificationCode } from '../services/emailService';

jest.mock('nodemailer', () => ({ createTransport: jest.fn() }));

describe('verification delivery', () => {
  const saved = process.env;
  beforeEach(() => {
    process.env = { ...saved };
    delete process.env.SMTP_PASS;
    delete process.env.SMTP_USER;
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    process.env = saved;
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('fails closed before creating a transport with incomplete credentials', async () => {
    process.env.SMTP_USER = 'sender@example.com';
    expect(await sendVerificationCode('recipient@example.com', '123456')).toBe(false);
    expect(nodemailer.createTransport).not.toHaveBeenCalled();
  });

  it('requires validated STARTTLS and keeps transport errors out of logs', async () => {
    process.env.SMTP_USER = 'sender@example.com';
    process.env.SMTP_PASS = 'stub-for-unit-test';
    process.env.SMTP_HOST = 'mail.example.com';
    const sendMail = jest.fn().mockRejectedValueOnce(new Error('sensitive response')).mockResolvedValueOnce({});
    (nodemailer.createTransport as jest.Mock).mockReturnValue({ sendMail });
    expect(await sendVerificationCode('recipient@example.com', '123456')).toBe(false);
    expect(console.error).toHaveBeenCalledWith('Failed to send verification email');
    expect(JSON.stringify((console.error as jest.Mock).mock.calls)).not.toContain('sensitive response');
    expect(await sendVerificationCode('recipient@example.com', '234567')).toBe(true);
    expect(nodemailer.createTransport).toHaveBeenCalledWith(expect.objectContaining({
      host: 'mail.example.com', port: 587, requireTLS: true, tls: { rejectUnauthorized: true },
    }));
  });
});
