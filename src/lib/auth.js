import { ID, Query } from "appwrite";
import { account, databaseId, databases, profileTblId } from "./appwrite";

async function SignUp(data) {
  try {
    const { email, password, name, mobile } = data;
    const userId = ID.unique();

    const user = await account.create({
      userId,
      name,
      email,
      password,
    });

    const profile = await databases.createDocument(
      databaseId,
      profileTblId,
      userId,
      { fullname: name, mobile, email, role: "customer" },
    );

    return {
      message: "Account created successfully! Redirecting to login...",
      user: { ...user, ...profile },
      error: null,
    };
  } catch (error) {
    console.error("Error creating account: FROM CU FUCT", error);
    return {
      message: "Error creating account: " + error.message,
      user: null,
      error,
    };
  }
}

async function UpdateProfile(userId, data) {
  try {
    const { email, address, fullname, mobile } = data;
    let user;
    try {
      if (!data) throw new Error("Provide data to update");

      user = await databases.updateDocument(databaseId, profileTblId, userId, {
        email,
        address,
        fullname,
        mobile,
      });
    } catch (error) {
      console.log(error);
      const acc = await account.get();
      if (acc.$id !== userId) return;
      const exist = await databases.listDocuments(databaseId, profileTblId, [
        Query.equal("$id", userId),
      ]);
      console.log("exist", exist);
      if (exist.documents.length) return;
      console.log("Creating new profile for user", acc);
      const fullname = acc.email.split("@")?.[0];
      user = await databases.createDocument(databaseId, profileTblId, userId, {
        fullname,
        email: acc.email,
        address,
        mobile: "234",
        role: "customer",
      });
    }

    return {
      message: "Profile updated successfully!",
      user,
      error: null,
    };
  } catch (error) {
    console.error("Error creating account: FROM CU FUCT", error);
    return {
      message: "Error updating profile: " + error.message,
      user: null,
      error,
    };
  }
}

async function SignIn(data) {
  try {
    const { email, password } = data;
    try {
      await account.deleteSession("current");
    } catch (error) {}
    await account.createEmailPasswordSession({ email, password });
    const user = await GetProfile();
    return {
      message: "Login successful!",
      user,
      error: null,
    };
  } catch (error) {
    console.error("Error logging in:", error);
    return {
      message:
        error.code === 401
          ? "Invalid email or password."
          : "Something went wrong. Please try again.",
      user: null,
      error,
    };
  }
}

async function sendPhoneOTP(phone) {
  const token = await account.createPhoneToken({
    userId: ID.unique(),
    phone,
  });

  return token.userId;
}

const verifyPhoneOTP = async (userId, otp) => {
  const session = await account.createSession({
    userId,
    secret: otp,
  });

  return session;
};
async function IsAdmin() {
  try {
    const user = await account.get();
    return user.labels?.includes("admin") ?? false;
  } catch (error) {
    return false;
  }
}
async function GetProfile() {
  try {
    const user = await account.get();
    try {
      const profile = await databases.getDocument(
        databaseId,
        profileTblId,
        user.$id,
      );
      return { ...user, ...profile };
    } catch (error) {
      return user;
    }
  } catch (error) {
    return null;
  }
}

async function GetUserByEmail(email) {
  try {
    const res = (
      await databases.listDocuments(databaseId, profileTblId, [
        Query.equal("email", email),
      ])
    ).documents;
    if (!res?.length) {
      throw new Error("This email is not found");
    }
    return { user: res?.[0], error: null };
  } catch (error) {
    console.log(error);
    return { user: null, error };
  }
}

// Send password recovery email
async function ForgotPassword(email) {
  try {
    await account.createRecovery({
      email,
      url: `${window.location.origin}/reset-password`,
    });

    return {
      message: "Password recovery email sent successfully!",
      error: null,
    };
  } catch (error) {
    console.error("Password recovery error:", error);

    return {
      message: error.message,
      error,
    };
  }
}

// Update password using recovery link
async function ResetPassword(userId, secret, password) {
  try {
    await account.updateRecovery({
      userId,
      secret,
      password,
    });

    return {
      message: "Password updated successfully!",
      error: null,
    };
  } catch (error) {
    console.error("Password reset error:", error);

    return {
      message: error.message,
      error,
    };
  }
}

export {
  SignUp,
  SignIn,
  GetProfile,
  GetUserByEmail,
  UpdateProfile,
  sendPhoneOTP,
  verifyPhoneOTP,
  ForgotPassword,
  ResetPassword,
  IsAdmin,
};
