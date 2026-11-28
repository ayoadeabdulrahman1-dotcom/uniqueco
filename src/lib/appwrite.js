import {
  Client,
  Account,
  Databases,
  OAuthProvider,
  Storage,
  Functions,
} from "appwrite";

const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID);

const account = new Account(client);
const databases = new Databases(client);
const storage = new Storage(client);
const functions = new Functions(client);

const databaseId = import.meta.env.VITE_APPWRITE_DB_ID;
const productTblId = import.meta.env.VITE_APPWRITE_PRODUCT_ID;
const profileTblId = import.meta.env.VITE_APPWRITE_PROFILE_ID;
const orderTblId = import.meta.env.VITE_APPWRITE_ORDER_ID;
const orderDetailsTblId = import.meta.env.VITE_APPWRITE_ORDER_DETAILS_ID;
const transactionTblId = import.meta.env.VITE_APPWRITE_TRANSACTION_ID;
const categoryTblId = import.meta.env.VITE_APPWRITE_CATEGORY_ID;
const settingsTblId = import.meta.env.VITE_APPWRITE_SETTINGS_ID;
const notificationsTblId = import.meta.env.VITE_APPWRITE_NOTIFICATIONTB_ID;
const newsletterTblId = import.meta.env.VITE_APPWRITE_NEWSLETTER_ID;
const bucketId = import.meta.env.VITE_APPWRITE_BUCKET_ID;
const newsletterFunctionId = import.meta.env
  .VITE_APPWRITE_NEWSLETTER_FUNCTION_ID;
const paystackVerificationFunctionId = import.meta.env
  .VITE_APPWRITE_PAYSTACK_FUNCTION_ID;

const contactTblId = import.meta.env.VITE_APPWRITE_CONTACT_ID;
const cartTblId = import.meta.env.VITE_APPWRITE_CART_ID;
const wishlistTblId = import.meta.env.VITE_APPWRITE_WISHLIST_ID;
export {
  client,
  account,
  databases,
  storage,
  OAuthProvider,
  databaseId,
  profileTblId,
  productTblId,
  orderTblId,
  orderDetailsTblId,
  transactionTblId,
  categoryTblId,
  settingsTblId,
  bucketId,
  notificationsTblId,
  functions,
  paystackVerificationFunctionId,
  newsletterTblId,
  newsletterFunctionId,
  contactTblId,
  cartTblId,
  wishlistTblId,
};
