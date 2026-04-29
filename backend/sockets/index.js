const jwt = require('jsonwebtoken');

const setupSocket = (io) => {
  // Authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.email} (${socket.user.role})`);

    // Join class rooms for real-time updates
    socket.on('join_class', (classId) => {
      socket.join(`class_${classId}`);
      console.log(`${socket.user.email} joined class_${classId}`);
    });

    socket.on('leave_class', (classId) => {
      socket.leave(`class_${classId}`);
    });

    // Join personal room for student notifications
    socket.join(`user_${socket.user.id}`);

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.email}`);
    });
  });
};

module.exports = setupSocket;
