export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export type ContactFormField = keyof ContactFormValues;
export type ContactFormErrors = Partial<
  Record<ContactFormField, string>
>;

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function validateContactForm(
  values: ContactFormValues
): ContactFormErrors {
  const errors: ContactFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters long.";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = "Email is required.";
  } else if (email.length > 254) {
    errors.email = "Email must be 254 characters or fewer.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  const subject = values.subject.trim();
  if (!subject) {
    errors.subject = "Subject is required.";
  } else if (subject.length < 2) {
    errors.subject = "Subject must be at least 2 characters long.";
  } else if (subject.length > 200) {
    errors.subject = "Subject must be 200 characters or fewer.";
  }

  const message = values.message.trim();
  if (!message) {
    errors.message = "Message is required.";
  } else if (message.length < 5) {
    errors.message = "Message must be at least 5 characters long.";
  } else if (message.length > 5000) {
    errors.message = "Message must be 5000 characters or fewer.";
  }

  return errors;
}
