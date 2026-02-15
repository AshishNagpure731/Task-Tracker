import User from '../../models/User';

describe('User Model', () => {
  describe('Password Hashing', () => {
    it('should hash password before saving', async () => {
      const user = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      await user.save();

      // Password should be hashed (not plain text)
      expect(user.password).not.toBe('password123');
      expect(user.password).toMatch(/^\$2[ayb]\$.{56}$/); // Bcrypt pattern
    });

    it('should not rehash password if not modified', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      const originalHash = user.password;

      // Update name only
      user.name = 'Updated Name';
      await user.save();

      // Password hash should remain the same
      expect(user.password).toBe(originalHash);
    });
  });

  describe('comparePassword Method', () => {
    it('should return true for correct password', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      // Need to select password explicitly
      const userWithPassword = await User.findById(user._id).select('+password');
      const isMatch = await userWithPassword!.comparePassword('password123');

      expect(isMatch).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const user = await User.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      const userWithPassword = await User.findById(user._id).select('+password');
      const isMatch = await userWithPassword!.comparePassword('wrongpassword');

      expect(isMatch).toBe(false);
    });
  });

  describe('Validation', () => {
    it('should fail without required fields', async () => {
      const user = new User({});

      let error;
      try {
        await user.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    });

    it('should fail with invalid email', async () => {
      const user = new User({
        name: 'Test User',
        email: 'invalid-email',
        password: 'password123',
      });

      let error;
      try {
        await user.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    });

    it('should fail with short password', async () => {
      const user = new User({
        name: 'Test User',
        email: 'test@example.com',
        password: '123', // Too short
      });

      let error;
      try {
        await user.save();
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    });

    it('should enforce unique email', async () => {
      await User.create({
        name: 'User 1',
        email: 'test@example.com',
        password: 'password123',
      });

      let error;
      try {
        await User.create({
          name: 'User 2',
          email: 'test@example.com', // Duplicate
          password: 'password123',
        });
      } catch (err) {
        error = err;
      }

      expect(error).toBeDefined();
    });
  });
});