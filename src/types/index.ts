interface CreateTeamsMessageDto {
  Desc: string;
  MailID: string;
  name: string;
}

interface SENDOTPTOMAIL {
  email: string;
  name: string;
  otp: string;
  company: string;
}

interface SENDOTPWHATSAPP {
  name: string;
  phone: string;
  OTP: string;
  co: string;
}
