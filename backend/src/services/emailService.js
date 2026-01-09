export const sendEmail = async (to, subject, body) => {
  console.log('Email sent to:', to);
  console.log('Subject:', subject);
  console.log('Body:', body);
  
  return true;
};

export const sendWelcomeEmail = async (email, businessName) => {
  return sendEmail(
    email,
    'Welcome to One-Click Business Builder!',
    `Thank you for creating your business profile for ${businessName}!`
  );
};

export const sendPasswordResetEmail = async (email, resetToken) => {
  return sendEmail(
    email,
    'Password Reset Request',
    `Click here to reset your password: ${resetToken}`
  );
};
