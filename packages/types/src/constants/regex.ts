export const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{10,32}$/;

export const INVITATION_CODE_REGEX = /^[A-Z]{3}-[A-Z]{3}$/;

export const ALIAS_REGEX = /^[a-z0-9\-]{3,50}$/;
