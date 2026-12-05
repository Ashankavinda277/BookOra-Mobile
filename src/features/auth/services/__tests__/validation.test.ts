import { loginSchema, registerSchema } from '@/features/auth/services/validation';

describe('auth validation schemas', () => {
  describe('loginSchema', () => {
    it('accepts valid username and password and trims username', () => {
      const result = loginSchema.safeParse({
        username: '  emilys  ',
        password: 'emilyspass',
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.username).toBe('emilys');
      }
    });

    it('rejects empty username and password with clear messages', () => {
      const result = loginSchema.safeParse({
        username: '   ',
        password: '',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const messages = result.error.issues.map((issue) => issue.message);
        expect(messages).toContain('Enter your username.');
        expect(messages).toContain('Enter your password.');
      }
    });
  });

  describe('registerSchema', () => {
    const validInput = {
      firstName: 'Ashan',
      lastName: 'Kavinda',
      email: 'ashan.kavinda@example.lk',
      username: 'ashankavinda',
      password: 'Password123',
      confirmPassword: 'Password123',
    };

    it('accepts a valid registration payload', () => {
      const result = registerSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email addresses', () => {
      const result = registerSchema.safeParse({
        ...validInput,
        email: 'ashan@',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Enter a valid email address.');
      }
    });

    it('rejects passwords shorter than 8 characters', () => {
      const result = registerSchema.safeParse({
        ...validInput,
        password: 'short',
        confirmPassword: 'short',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toBe('Use at least 8 characters.');
      }
    });

    it('rejects mismatched password confirmation', () => {
      const result = registerSchema.safeParse({
        ...validInput,
        confirmPassword: 'DifferentPassword',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const confirmIssue = result.error.issues.find(
          (issue) => issue.path[0] === 'confirmPassword',
        );
        expect(confirmIssue?.message).toBe('Passwords do not match.');
      }
    });

    it('rejects usernames with spaces or unsupported symbols', () => {
      const result = registerSchema.safeParse({
        ...validInput,
        username: 'ashan kavinda!',
      });

      expect(result.success).toBe(false);
    });
  });
});
