import axios from "axios";
import { HanaClient } from "../db/hanaClient";
import {
  createTeamsMessage,
  generateRandNumber,
  getCompany,
  modifyPhoneNumber,
  sendAuthOTPMail,
  sendOTPWhatsapp,
} from "../helpers/functions";
import { loginToSmS } from "../helpers/functions";

const hanaClient = new HanaClient();

export const generateOTP = async (userId: string, companyId: string) => {
  await hanaClient.connect(companyId);
  try {
    const newOTP = generateRandNumber();
    const updateOTP = `UPDATE "BI_USERMASTER" SET PWDOTP = '${newOTP}' WHERE USER_ID = '${userId}';`;
    await hanaClient.executeQuery(updateOTP);
    const getDetails = `SELECT PWDOTP, USER_EMAIL, USER_MOBILE1, EMP_FULLNAME FROM BI_USERMASTER WHERE USER_ID = '${userId}' `;
    const userDetails = await hanaClient.executeQuery(getDetails);

    // Sending OTP to Teams
    try {
      const teamsdata: CreateTeamsMessageDto = {
        Desc: `${userDetails[0].PWDOTP} is your login OTP for ${getCompany(
          companyId
        )}. Regards IT Support`,
        MailID: userDetails[0].USER_EMAIL,
        name: userDetails[0].EMP_FULLNAME,
      };
      await createTeamsMessage(teamsdata);
    } catch (error) {
      console.log(`Error in sending OTP message to Teams ${getCompany}`);
    }

    // Sending OTP to SMS
    const phone = await modifyPhoneNumber(userDetails[0].USER_MOBILE1);
    const loggedIn = await loginToSmS();
    if (loggedIn) {
      const smsdata = {
        msgCategory: "4.5",
        contentType: "3.1",
        senderAddr: "NE-EORDER",
        dndCategory: "Campaign",
        priority: 1,
        clientTxnId: "112346587963",
        recipient: phone,
        msg: `${userDetails[0].PWDOTP} is your login OTP for ${getCompany(
          companyId
        )}. Regards IT Support`,
        dr: "1",
      };

      try {
        await axios.post(`${process.env.SMS_SENT_API}`, smsdata, {
          headers: {
            Authorization: `Bearer ${loggedIn.data.token}`,
          },
        });
      } catch (error) {
        console.log(`Error in sending OTP message to SMS ${getCompany}`);
      }
    }

    // Sending OTP to Email
    const mailer: SENDOTPTOMAIL = {
      email: userDetails[0].USER_EMAIL,
      name: userDetails[0].EMP_FULLNAME,
      otp: userDetails[0].PWDOTP.toString(),
      company: getCompany(companyId) as string,
    };

    try {
      await sendAuthOTPMail(mailer);
    } catch (error) {
      console.log(`Error in sending OTP message to Email ${getCompany}`);
    }

    // Sending OTP to Whatsapp
    const d = {
      name: userDetails[0].EMP_FULLNAME,
      phone: userDetails[0].USER_MOBILE1,
      OTP: userDetails[0].PWDOTP.toString(),
      co: getCompany(companyId) as string,
    };

    try {
      await sendOTPWhatsapp(d);
    } catch (error) {
      console.log(`Error in sending OTP message to Phone ${getCompany}`);
    }

    return {
      status: "success",
      message: "OTP generated successfully",
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to generate OTP",
    };
  } finally {
    hanaClient.close();
  }
};

export const verifyOTP = async (
  otp: string,
  userId: string,
  companyId: string
) => {
  await hanaClient.connect(companyId);
  try {
    const company = getCompany(companyId);
    if (!company) {
      return {
        success: false,
        error: "Company not found",
      };
    }
    const query = `SELECT * FROM  "BI_USERMASTER"  WHERE USER_ID = '${userId}';`;
    const result = await hanaClient.executeQuery(query);

    if (otp != result[0].PWDOTP) {
      return {
        success: false,
        error: "Invalid OTP",
      };
    }
    return {
      success: true,
      message: "OTP verified successfully",
      user: result[0],
    };
  } catch (error) {
    return false;
  } finally {
    hanaClient.close();
  }
};
