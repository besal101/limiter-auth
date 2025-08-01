import axios from "axios";
import { transporter } from "../config/mail.config";

export const getCompany = (co: string) => {
  switch (co) {
    case "BI_NEGT":
      return "New East General Trading FZCO";
    case "BI_NESA":
      return "New East Shipping Agency";
    case "BI_NEGTLLC":
      return "New East General Trading LLC";
    case "BI_NEGT_KSA":
      return "New East - KSA";
    case "BI_NEGT_OMAN":
      return "New East - Oman";
    case "BI_NEGT_KW":
      return "New East - Kuwait";
    case "BI_NEGT_BAHRAIN":
      return "New East - Bahrain";
    case "BI_NEGT_JPN":
      return "New East - Japan";
    case "BI_NEGT_TEST":
      return "Test Database";
    default:
      return false;
  }
};

export const generateRandNumber = (): string => {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  let otp = randomNum.toString();
  if (otp.length !== 5) {
    otp = otp.padStart(5, "0");
  }

  return otp;
};

export const createTeamsMessage = async (data: any) => {
  try {
    const response = await axios.post(
      `${process.env.TEAMS_API}&Name=${data.name}&MailID=${data.MailID}&Desc=${data.Desc}`
    );
    return response.data;
  } catch (error) {
    console.log("ERROR SENDING TEAMS MERSSAGE");
    throw error;
  }
};

export const modifyPhoneNumber = (str: string) => {
  return str.replace("+", "");
};

export const loginToSmS = async () => {
  try {
    const response = await axios.post(`${process.env.SMS_LOGIN_API}`, {
      username: process.env.SMS_LOGIN_USERNAME,
      password: process.env.SMS_LOGIN_PASSWORD,
    });
    return response;
  } catch (error) {
    console.log("ERROR LOGIN TO SMS SERVER");
  }
};

export const sendOTPMail = async (data: SENDOTPTOMAIL) => {
  try {
    const response = await axios.post(`${process.env.MAIL_API}`, data);
    return response;
  } catch (error) {
    console.log("ERROR SENDING OTP MAIL");
  }
};

export const sendAuthOTPMail = async (createMailerDto: SENDOTPTOMAIL) => {
  const info = await transporter.sendMail({
    from: '"OTP Login 🧾"noreply@neweast.co', // sender address
    to: createMailerDto.email,
    subject: `OTP Login - ${createMailerDto.company}`, // Subject line
    html: `<!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta http-equiv="X-UA-Compatible" content="IE=edge">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>OTP Verification</title>
                    <style>
                        body {
                            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                            margin: 0;
                            padding: 0;
                            background-color: #f8fafc;
                            line-height: 1.6;
                        }

                        .email-wrapper {
                            width: 100%;
                            background-color: #f8fafc;
                            padding: 40px 20px;
                        }

                        .container {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            border-radius: 12px;
                            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
                            overflow: hidden;
                        }

                        .header {
                            background-color: #EF4444;
                            padding: 40px 30px;
                            text-align: center;
                        }

                        .header h1 {
                            color: #ffffff;
                            margin: 0;
                            font-size: 28px;
                            font-weight: 600;
                        }

                        .header p {
                            color: #e2e8f0;
                            margin: 8px 0 0 0;
                            font-size: 16px;
                        }

                        .content {
                            padding: 40px 30px;
                        }

                        .greeting {
                            font-size: 18px;
                            color: #1a202c;
                            margin-bottom: 24px;
                            font-weight: 500;
                        }

                        .otp-section {
                            background-color: #FEE8E8;
                            border: 2px dashed #EF4444;
                            border-radius: 8px;
                            padding: 30px;
                            text-align: center;
                            margin: 30px 0;
                        }

                        .otp-label {
                            font-size: 14px;
                            color: #EF4444;
                            text-transform: uppercase;
                            letter-spacing: 1px;
                            margin-bottom: 12px;
                            font-weight: 600;
                        }

                        .otp-code {
                            font-size: 36px;
                            font-weight: 700;
                            color: #2d3748;
                            letter-spacing: 8px;
                            font-family: 'Courier New', monospace;
                            margin: 0;
                            padding: 16px;
                            background-color: #ffffff;
                            border-radius: 6px;
                            border: 1px solid #e2e8f0;
                            display: inline-block;
                        }

                        .description {
                            font-size: 16px;
                            color: #4a5568;
                            margin: 24px 0;
                            line-height: 1.7;
                        }

                        .warning-box {
                            background-color: #fef5e7;
                            border-left: 4px solid #f6ad55;
                            padding: 16px 20px;
                            margin: 24px 0;
                            border-radius: 0 6px 6px 0;
                        }

                        .warning-text {
                            color: #744210;
                            font-size: 14px;
                            margin: 0;
                            font-weight: 500;
                        }

                        .footer {
                            background-color: #f7fafc;
                            padding: 30px;
                            text-align: center;
                            border-top: 1px solid #e2e8f0;
                        }

                        .footer-text {
                            color: #718096;
                            font-size: 14px;
                            margin: 0 0 8px 0;
                        }

                        .company-name {
                            color: #2d3748;
                            font-weight: 600;
                            font-size: 16px;
                            margin: 0;
                        }

                        .divider {
                            height: 1px;
                            background-color: #e2e8f0;
                            margin: 24px 0;
                        }

                        /* Responsive design */
                        @media only screen and (max-width: 600px) {
                            .email-wrapper {
                                padding: 20px 10px;
                            }
                            
                            .header, .content, .footer {
                                padding: 30px 20px;
                            }
                            
                            .otp-code {
                                font-size: 28px;
                                letter-spacing: 4px;
                            }
                            
                            .header h1 {
                                font-size: 24px;
                            }
                        }
                    </style>
                </head>
                <body>
                    <div class="email-wrapper">
                        <div class="container">
                            <div class="header">
                                <h1>Verification Code</h1>
                                <p>Secure access to your BI System</p>
                            </div>
                            
                            <div class="content">
                                <p class="greeting">Hi ${createMailerDto.name},</p>
                                
                                <p class="description">
                                    Please use the verification code below to login to your BI System for ${createMailerDto.company}.
                                </p>
                                
                                <div class="otp-section">
                                    <div class="otp-label">Your Verification Code</div>
                                    <p class="otp-code">${createMailerDto.otp}</p>
                                </div>
                                
                                <div class="warning-box">
                                    <p class="warning-text">
                                        ⚠️ This code will expire in 10 minutes. Do not share this code with anyone for security reasons.
                                    </p>
                                </div>
                                
                                <div class="divider"></div>
                                
                                <p class="description" style="font-size: 14px; color: #718096;">
                                    If you didn't request this verification code, please ignore this email or contact our support team if you have concerns.
                                </p>
                            </div>
                            
                            <div class="footer">
                                <p class="footer-text">This is an automated message. Please do not reply to this email.</p>
                                <p class="company-name">Business Systems & IT</p>
                            </div>
                        </div>
                    </div>
                </body>
                </html>
                `, // html body
  });
  return info;
};

const sendOTPTotWhatsapp = async (token: string, data: SENDOTPWHATSAPP) => {
  const requestBody = {
    phone: data.phone,
    media: {
      type: "media_template",
      template_name: "eorder_otp",
      lang_code: "en_US",
      body: [
        {
          text: data.OTP,
        },
      ],
      button: [
        {
          button_type: "authentication",
          button_no: "0",
          text: data.OTP,
        },
      ],
    },
  };
  try {
    const response = await axios.post(
      `${process.env.WHATSAPP_API_MESSAGE_URL}`,
      requestBody,
      {
        headers: {
          Authorization: token,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error in sending OTP Whatsapp");
    throw error;
  }
};

const loginToWhatsappAPI = async (): Promise<{
  status: string;
  message: string;
  JWTAUTH?: string;
}> => {
  const body = {
    username: `${process.env.WHATSAPP_API_LOGIN_USERNAME}`,
    password: `${process.env.WHATSAPP_API_LOGIN_PASSWORD}`,
  };
  try {
    const { data } = await axios.post(
      `${process.env.WHATSAPP_API_LOGIN_URL}`,
      body
    );
    return {
      status: "success",
      message: "Login to whatsapp service successful",
      JWTAUTH: data.JWTAUTH,
    };
  } catch (err) {
    return {
      status: "error",
      message: "Unable to login to whatsapp service",
    };
  }
};

export const sendOTPWhatsapp = async (data: SENDOTPWHATSAPP) => {
  try {
    const { JWTAUTH } = await loginToWhatsappAPI();
    const status = await sendOTPTotWhatsapp(JWTAUTH as string, data);
    return status;
  } catch (error) {
    console.log("ERROR SENDING OTP WHATSAPP");
  }
};
