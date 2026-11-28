import { ID, Query, Permission, Role } from "appwrite";

import {
  client,
  bucketId,
  categoryTblId,
  databaseId,
  databases,
  productTblId,
  orderTblId,
  orderDetailsTblId,
  transactionTblId,
  settingsTblId,
  notificationsTblId,
  newsletterTblId,
  functions,
  contactTblId,
  newsletterFunctionId,
  storage,
  cartTblId,
  wishlistTblId,
} from "./appwrite";
// Generate a slug from a product name
function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
// Normalize category relationship value
function normalizeCategoryId(category) {
  if (Array.isArray(category)) {
    category = category[0];
  }

  if (category && typeof category === "object") {
    category = category.$id;
  }

  return category;
}

// Upload product image
export async function UploadFile(file) {
  try {
    return await storage.createFile(bucketId, ID.unique(), file);
  } catch (error) {
    console.error("Error uploading file:", error);
    throw error;
  }
}

// Delete product image
export async function DeleteFile(fileId) {
  try {
    await storage.deleteFile(bucketId, fileId);
  } catch (error) {
    console.error("Error deleting file:", error);
    throw error;
  }
}

// Get image preview URL
export async function GetFilePreview(fileId) {
  try {
    return await storage.getFilePreview(bucketId, fileId);
  } catch (error) {
    console.error("Error getting file preview:", error);
    throw error;
  }
}

// Get image download URL
export async function GetFileDownload(fileId) {
  try {
    return await storage.getFileDownload(bucketId, fileId);
  } catch (error) {
    console.error("Error downloading file:", error);
    throw error;
  }
}

// Add product
export async function addProduct(data) {
  try {
    if (!data.imagefile) {
      throw new Error("Please select a product image.");
    }

    const category = normalizeCategoryId(data.category);

    if (!category) {
      throw new Error("Please select a product category.");
    }

    const uploadedFile = await UploadFile(data.imagefile);

    const fileUrl = storage.getFileView(bucketId, uploadedFile.$id).toString();

    return await databases.createDocument(
      databaseId,
      productTblId,
      ID.unique(),
      {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: Math.round(Number(data.price)),
        originalPrice: Number(data.originalPrice),
        oldPrice: data.oldPrice == null ? null : Number(data.oldPrice),
        discountPercent: Number(data.discountPercent) || 0,
        stock: Number(data.stock),
        categoryId: category,
        badge: data.badge,
        thumbnail: fileUrl,
      },
    );
  } catch (error) {
    console.error("Error adding product:", error);
    throw error;
  }
}

export async function deleteProduct(product) {
  try {
    if (!product?.$id && !product?.id) {
      throw new Error("Product ID is missing.");
    }

    const productId = product.$id || product.id;

    // Delete the product document from Appwrite
    const deletedProduct = await databases.deleteDocument(
      databaseId,
      productTblId,
      productId,
    );

    // Delete its uploaded image from Appwrite Storage
    if (product.thumbnail) {
      try {
        const imageUrl = new URL(product.thumbnail);
        const pathParts = imageUrl.pathname.split("/");
        const filesIndex = pathParts.indexOf("files");

        const fileBucketId = pathParts[pathParts.indexOf("buckets") + 1];
        const fileId = pathParts[filesIndex + 1];

        if (
          filesIndex !== -1 &&
          fileBucketId === bucketId &&
          fileId &&
          pathParts[filesIndex + 2] === "view"
        ) {
          await storage.deleteFile(bucketId, fileId);
        }
      } catch (imageError) {
        console.warn("Product deleted, but image cleanup failed:", imageError);
      }
    }

    return deletedProduct;
  } catch (error) {
    console.error("Error deleting product:", error);
    throw error;
  }
}

// Fetch all products with category names
export async function getProducts() {
  try {
    const [productResponse, categoryResponse] = await Promise.all([
      databases.listDocuments(databaseId, productTblId),
      databases.listDocuments(databaseId, categoryTblId),
    ]);

    const categoryMap = new Map(
      categoryResponse.documents.map((category) => [
        category.$id,
        category.name,
      ]),
    );

    return productResponse.documents.map((product) => {
      const categoryId = normalizeCategoryId(product.categoryId);

      return {
        ...product,
        id: product.$id,
        slug: product.slug || createSlug(product.name),
        categoryId,
        category: categoryId,
        categoryName: categoryMap.get(categoryId) || "Uncategorized",
      };
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  }
}

// Update product
export async function updateProduct(productId, data) {
  try {
    const category = normalizeCategoryId(data.category);

    let thumbnail = data.thumbnail;

    if (data.imagefile) {
      const uploadedFile = await UploadFile(data.imagefile);

      thumbnail = storage.getFileView(bucketId, uploadedFile.$id).toString();
    }

    const productData = {
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: Math.round(Number(data.price)),
      originalPrice: Number(data.originalPrice),
      oldPrice: data.oldPrice == null ? null : Number(data.oldPrice),
      discountPercent: Number(data.discountPercent) || 0,
      stock: Number(data.stock),
      categoryId: category,
      badge: data.badge,
      thumbnail,
    };

    return await databases.updateDocument(
      databaseId,
      productTblId,
      productId,
      productData,
    );
  } catch (error) {
    console.error("Error updating product:", error);
    throw error;
  }
}

// Add category
export async function addCategory(name) {
  try {
    return await databases.createDocument(
      databaseId,
      categoryTblId,
      ID.unique(),
      { name },
    );
  } catch (error) {
    console.error("Error adding category:", error);
    throw error;
  }
}

// Update category
export async function updateCategory(categoryId, name) {
  try {
    return await databases.updateDocument(
      databaseId,
      categoryTblId,
      categoryId,
      { name },
    );
  } catch (error) {
    console.error("Error updating category:", error);
    throw error;
  }
}

// Delete category
export async function deleteCategory(categoryId) {
  try {
    return await databases.deleteDocument(
      databaseId,
      categoryTblId,
      categoryId,
    );
  } catch (error) {
    console.error("Error deleting category:", error);
    throw error;
  }
}

// Fetch all categories
export async function getCategories() {
  try {
    const response = await databases.listDocuments(databaseId, categoryTblId);

    return response.documents;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw error;
  }
}

// Create an order and its order details in Appwrite

export async function createOrder({
  customerId,
  items,
  subtotal,
  deliveryFee,
  taxAmount = 0,
  total,
  deliveryAddress,
  paymentMethod,
}) {
  let createdOrder = null;
  const createdDetailIds = [];
  const updatedProducts = [];

  try {
    if (!customerId) {
      throw new Error("Customer ID is missing.");
    }

    if (!items?.length) {
      throw new Error("Your cart is empty.");
    }

    // Validate cart items and group quantities by product.
    const productQuantities = new Map();

    for (const item of items) {
      const productId = item.productId || item.id;
      const quantity = Number(item.quantity);
      const price = Number(item.price);

      if (
        !productId ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        !Number.isFinite(price) ||
        price < 0
      ) {
        throw new Error("Invalid product information in your cart.");
      }

      productQuantities.set(
        productId,
        (productQuantities.get(productId) || 0) + quantity,
      );
    }

    // Check actual stock in Appwrite before creating the order.
    const productSnapshots = new Map();

    for (const [productId, quantity] of productQuantities) {
      const product = await databases.getDocument(
        databaseId,
        productTblId,
        productId,
      );

      const availableStock = Number(product.stock ?? 0);

      if (availableStock < quantity) {
        throw new Error(
          `${product.name} has only ${availableStock} unit(s) available.`,
        );
      }

      productSnapshots.set(productId, {
        stock: availableStock,
        quantity,
      });
    }

    // Create the main order.
    createdOrder = await databases.createDocument(
      databaseId,
      orderTblId,
      ID.unique(),
      {
        customerId,
        date: new Date().toISOString(),
        total: Math.round(Number(total)),
        paymentStatus: "unpaid",
        paymentMethod,
        orderStatus: "pending",
        deliveryName: deliveryAddress.fullname,
        deliveryMobile: deliveryAddress.mobile,
        deliveryEmail: deliveryAddress.email,
        deliveryAddress: deliveryAddress.address,
        deliveryCity: deliveryAddress.city,
        deliveryState: deliveryAddress.state,
        deliveryNote: deliveryAddress.deliveryNote || "",
        deliveryFee: Math.round(Number(deliveryFee)),
        subtotal: Math.round(Number(subtotal)),
        taxAmount: Math.round(Number(taxAmount)),
        orderDetails: [],
      },
    );

    // Create order details.
    for (const item of items) {
      const detail = await databases.createDocument(
        databaseId,
        orderDetailsTblId,
        ID.unique(),
        {
          productID: item.productId || item.id,
          productName: item.name,
          quantity: Number(item.quantity),
          price: Math.round(Number(item.price)),
        },
      );

      createdDetailIds.push(detail.$id);
    }

    // Reduce product stock in Appwrite.
    for (const [productId, snapshot] of productSnapshots) {
      const updatedProduct = await databases.updateDocument(
        databaseId,
        productTblId,
        productId,
        {
          stock: snapshot.stock - snapshot.quantity,
        },
      );

      updatedProducts.push({
        productId,
        previousStock: snapshot.stock,
      });
    }

    // Connect order details to the order.
    const savedOrder = await databases.updateDocument(
      databaseId,
      orderTblId,
      createdOrder.$id,
      {
        orderDetails: createdDetailIds,
      },
    );

    return savedOrder;
  } catch (error) {
    console.error("Error creating order:", error);

    // Restore stock if the order process fails.
    for (const product of updatedProducts.reverse()) {
      try {
        await databases.updateDocument(
          databaseId,
          productTblId,
          product.productId,
          { stock: product.previousStock },
        );
      } catch (restoreError) {
        console.error("Could not restore product stock:", restoreError);
      }
    }

    // Remove incomplete order details.
    for (const detailId of createdDetailIds) {
      try {
        await databases.deleteDocument(databaseId, orderDetailsTblId, detailId);
      } catch (cleanupError) {
        console.error(
          "Could not remove incomplete order detail:",
          cleanupError,
        );
      }
    }

    // Remove incomplete order.
    if (createdOrder) {
      try {
        await databases.deleteDocument(
          databaseId,
          orderTblId,
          createdOrder.$id,
        );
      } catch (cleanupError) {
        console.error("Could not remove incomplete order:", cleanupError);
      }
    }

    throw error;
  }
}

// Create a transaction in Appwrite
export async function createTransaction({
  orderId,
  customerId,
  amount,
  method,
  reference,
  status,
}) {
  try {
    if (!orderId || !customerId || !reference) {
      throw new Error("Transaction information is incomplete.");
    }

    return await databases.createDocument(
      databaseId,
      transactionTblId,
      ID.unique(),
      {
        orderID: orderId,
        customerID: customerId,
        transaction: Math.round(Number(amount)),
        method,
        reference,
        date: new Date().toISOString(),
        status,
      },
    );
  } catch (error) {
    console.error("Error creating transaction:", error);
    throw error;
  }
}

// Fetch all transactions for the admin dashboard
export async function getAllTransactions() {
  try {
    const response = await databases.listDocuments(
      databaseId,
      transactionTblId,
      [
        Query.orderDesc("date"),
        Query.limit(100),
        Query.select(["*", "orderID.*", "customerID.*"]),
      ],
    );

    return response.documents;
  } catch (error) {
    console.error("Error fetching all transactions:", error);
    throw error;
  }
}

// Fetch orders belonging to a specific customer
export async function getCustomerOrders(customerId) {
  try {
    if (!customerId) throw new Error("Customer ID is missing.");

    const response = await databases.listDocuments(databaseId, orderTblId, [
      Query.equal("customerId", customerId),
      Query.orderDesc("$createdAt"),
      Query.select(["*", "orderDetails.*", "orderDetails.productID.*"]),
    ]);

    return response.documents;
  } catch (error) {
    console.error("Error fetching customer orders:", error);
    throw error;
  }
}

export async function getAllOrders() {
  try {
    console.log("getAllOrders function called");
    const response = await databases.listDocuments(databaseId, orderTblId, [
      Query.orderDesc("$createdAt"),
      Query.select(["*", "orderDetails.*", "customerId.*"]),
    ]);

    return response.documents;
    console.log("Sample order:", response.documents[0]);
  } catch (error) {
    console.error("Error fetching all orders:", error);
    throw error;
  }
}

export async function updateAdminOrder(orderId, changes) {
  try {
    if (!orderId) {
      throw new Error("Order ID is missing.");
    }

    const transactionStatusMap = {
      paid: "Successful",
      unpaid: "Pending",
      failed: "Failed",
    };

    const transactionStatus = transactionStatusMap[changes.paymentStatus];

    if (!transactionStatus) {
      throw new Error("Unsupported payment status for transaction update.");
    }

    // Update the order document
    const updatedOrder = await databases.updateDocument(
      databaseId,
      orderTblId,
      orderId,
      {
        orderStatus: changes.orderStatus,
        paymentStatus: changes.paymentStatus,
      },
    );

    // Find transactions belonging to this order
    const transactionResponse = await databases.listDocuments(
      databaseId,
      transactionTblId,
      [Query.equal("orderID", orderId), Query.limit(100)],
    );

    // Update the matching transaction documents
    await Promise.all(
      transactionResponse.documents.map((transaction) =>
        databases.updateDocument(
          databaseId,
          transactionTblId,
          transaction.$id,
          {
            status: transactionStatus,
          },
        ),
      ),
    );

    return updatedOrder;
  } catch (error) {
    console.error("Error updating admin order:", error);
    throw error;
  }
}

export async function cancelCustomerOrder(orderId, customerId) {
  try {
    if (!orderId || !customerId) {
      throw new Error("Order ID or customer ID is missing.");
    }

    // Get the order from Appwrite
    const order = await databases.getDocument(databaseId, orderTblId, orderId, [
      Query.select(["*", "orderDetails.*"]),
    ]);

    // Verify order ownership
    const ownerId =
      typeof order.customerId === "string"
        ? order.customerId
        : order.customerId?.$id;

    if (ownerId !== customerId) {
      throw new Error("You are not allowed to cancel this order.");
    }

    const currentStatus = String(order.orderStatus).toLowerCase();

    if (["shipped", "delivered", "cancelled"].includes(currentStatus)) {
      throw new Error("This order can no longer be cancelled.");
    }

    // Get order details
    const orderDetails = (order.orderDetails || []).map((detail) =>
      typeof detail === "string" ? null : detail,
    );

    const resolvedDetails = await Promise.all(
      (order.orderDetails || []).map(async (detail) => {
        if (typeof detail === "string") {
          return await databases.getDocument(
            databaseId,
            orderDetailsTblId,
            detail,
          );
        }

        return detail;
      }),
    );

    if (!resolvedDetails.length) {
      throw new Error("Order details could not be found.");
    }

    // Fetch products and their current stock before cancellation
    const productsToRestore = [];

    for (const detail of resolvedDetails) {
      const productId =
        typeof detail.productID === "string"
          ? detail.productID
          : detail.productID?.$id;

      const quantity = Number(detail.quantity);

      if (!productId || !Number.isInteger(quantity) || quantity < 1) {
        throw new Error("Invalid product information in this order.");
      }

      const product = await databases.getDocument(
        databaseId,
        productTblId,
        productId,
      );

      productsToRestore.push({
        productId,
        previousStock: Number(product.stock ?? 0),
        quantity,
      });
    }

    // Mark order as cancelled first to prevent duplicate restoration
    const cancelledOrder = await databases.updateDocument(
      databaseId,
      orderTblId,
      orderId,
      {
        orderStatus: "cancelled",
      },
    );

    // Restore product quantities
    for (const product of productsToRestore) {
      await databases.updateDocument(
        databaseId,
        productTblId,
        product.productId,
        {
          stock: product.previousStock + product.quantity,
        },
      );
    }

    return cancelledOrder;
  } catch (error) {
    console.error("Error cancelling order:", error);
    throw error;
  }
}

// Create notification
export async function createNotification({
  title,
  message,
  type,
  relatedId = "",
  notificationId = ID.unique(),
}) {
  try {
    return await databases.createDocument(
      databaseId,
      notificationsTblId,
      notificationId,
      {
        title,
        message,
        type,
        relatedId,
        isRead: false,
      },
    );
  } catch (error) {
    if (error.code === 409) return null;

    console.error("Error creating notification:", error);
    throw error;
  }
}

// Get all notifications
export async function getNotifications() {
  try {
    const response = await databases.listDocuments(
      databaseId,
      notificationsTblId,
      [Query.orderDesc("$createdAt"), Query.limit(100)],
    );

    return response.documents;
  } catch (error) {
    console.error("Error fetching notifications:", error);
    throw error;
  }
}

// Mark one notification as read
export async function markNotificationAsRead(notificationId) {
  try {
    return await databases.updateDocument(
      databaseId,
      notificationsTblId,
      notificationId,
      { isRead: true },
    );
  } catch (error) {
    console.error("Error marking notification as read:", error);
    throw error;
  }
}

// Mark all notifications as read
export async function markAllNotificationsAsRead() {
  try {
    const notifications = await getNotifications();

    const unread = notifications.filter((item) => !item.isRead);

    return await Promise.all(
      unread.map((item) =>
        databases.updateDocument(databaseId, notificationsTblId, item.$id, {
          isRead: true,
        }),
      ),
    );
  } catch (error) {
    console.error("Error marking all notifications as read:", error);
    throw error;
  }
}

// Delete one notification
export async function deleteNotification(notificationId) {
  try {
    return await databases.deleteDocument(
      databaseId,
      notificationsTblId,
      notificationId,
    );
  } catch (error) {
    console.error("Error deleting notification:", error);
    throw error;
  }
}

// Clear all notifications
export async function clearAllNotifications() {
  try {
    const notifications = await getNotifications();

    return await Promise.all(
      notifications.map((item) =>
        databases.deleteDocument(databaseId, notificationsTblId, item.$id),
      ),
    );
  } catch (error) {
    console.error("Error clearing notifications:", error);
    throw error;
  }
}

const SETTINGS_DOCUMENT_ID = "uniqueco-settings";

// Get store settings from Appwrite
export async function getStoreSettings() {
  try {
    const response = await databases.getDocument(
      databaseId,
      settingsTblId,
      SETTINGS_DOCUMENT_ID,
    );

    return JSON.parse(response.settingsJson);
  } catch (error) {
    if (error.code === 404) {
      console.log("No saved settings found. Using default settings.");
      return null;
    }

    console.error("Error fetching store settings:", error);
    throw error;
  }
}

// Save store settings to Appwrite
export async function saveStoreSettings(settings) {
  const settingsJson = JSON.stringify(settings);

  try {
    await databases.getDocument(
      databaseId,
      settingsTblId,
      SETTINGS_DOCUMENT_ID,
    );

    const response = await databases.updateDocument(
      databaseId,
      settingsTblId,
      SETTINGS_DOCUMENT_ID,
      { settingsJson },
    );

    return response;
  } catch (error) {
    if (error.code === 404) {
      const response = await databases.createDocument(
        databaseId,
        settingsTblId,
        SETTINGS_DOCUMENT_ID,
        { settingsJson },
      );

      return response;
    }

    console.error("Error saving store settings:", error);
    throw error;
  }
}

// Subscribe to the UNIQUECO newsletter
export async function subscribeToNewsletter(email) {
  const normalizedEmail = String(email || "")
    .trim()
    .toLowerCase();

  if (!normalizedEmail) {
    throw new Error("Please enter your email address.");
  }

  try {
    return await databases.createDocument(
      databaseId,
      newsletterTblId,
      ID.unique(),
      {
        email: normalizedEmail,
        subscribedAt: new Date().toISOString(),
        status: "active",
      },
    );
  } catch (error) {
    if (error.code === 409) {
      throw new Error("This email is already subscribed.");
    }

    console.error("Error subscribing to newsletter:", error);
    throw error;
  }
}

// Fetch newsletter subscribers through the secure Appwrite Function
export async function getNewsletterSubscribers() {
  try {
    const execution = await functions.createExecution(
      newsletterFunctionId,
      "",
      false,
      "/",
      "GET",
    );

    const response = JSON.parse(execution.responseBody);

    if (!response.success) {
      throw new Error(
        response.message || "Failed to fetch newsletter subscribers.",
      );
    }

    return {
      total: response.total,
      subscribers: response.subscribers,
    };
  } catch (error) {
    console.error("Error fetching newsletter subscribers:", error);
    throw error;
  }
}

// Send a newsletter through the secure Appwrite Function
export async function sendNewsletter({ subject, htmlContent, textContent }) {
  try {
    if (!subject?.trim()) {
      throw new Error("Please enter an email subject.");
    }

    if (!htmlContent?.trim() && !textContent?.trim()) {
      throw new Error("Please enter a newsletter message.");
    }

    const execution = await functions.createExecution(
      newsletterFunctionId,
      JSON.stringify({
        subject: subject.trim(),
        htmlContent: htmlContent?.trim() || "",
        textContent: textContent?.trim() || "",
      }),
      false,
      "/",
      "POST",
      {
        "Content-Type": "application/json",
      },
    );

    const response = JSON.parse(execution.responseBody || "{}");

    if (!response.success) {
      throw new Error(response.message || "Failed to send newsletter.");
    }

    return response;
  } catch (error) {
    console.error("Error sending newsletter:", error);
    throw error;
  }
}

// Submit a customer Contact Us message
export async function submitContactMessage({ name, email, subject, message }) {
  const execution = await functions.createExecution(
    newsletterFunctionId,
    JSON.stringify({
      action: "contact-submit",
      name,
      email,
      subject,
      message,
    }),
    false,
    "/",
    "POST",
    {
      "Content-Type": "application/json",
    },
  );

  const response = JSON.parse(execution.responseBody || "{}");

  if (!response.success) {
    throw new Error(response.message || "Unable to send your message.");
  }

  return response;
}

// Fetch all customer contact messages (admin only)
export async function getContactMessages() {
  const execution = await functions.createExecution(
    newsletterFunctionId,
    JSON.stringify({ action: "contact-list" }),
    false,
    "/",
    "POST",
    {
      "Content-Type": "application/json",
    },
  );

  const response = JSON.parse(execution.responseBody || "{}");

  if (!response.success) {
    throw new Error(response.message || "Unable to fetch contact messages.");
  }

  return response.messages || [];
}

// Reply to a customer contact message
export async function replyToContactMessage(contactId, reply) {
  const execution = await functions.createExecution(
    newsletterFunctionId,
    JSON.stringify({
      action: "contact-reply",
      contactId,
      reply,
    }),
    false,
    "/",
    "POST",
    {
      "Content-Type": "application/json",
    },
  );

  const response = JSON.parse(execution.responseBody || "{}");

  if (!response.success) {
    throw new Error(response.message || "Unable to send your reply.");
  }

  return response;
}

// Update a customer contact message status
export async function updateContactMessageStatus(contactId, status) {
  const execution = await functions.createExecution(
    newsletterFunctionId,
    JSON.stringify({
      action: "contact-status",
      contactId,
      status,
    }),
    false,
    "/",
    "POST",
    {
      "Content-Type": "application/json",
    },
  );

  const response = JSON.parse(execution.responseBody || "{}");

  if (!response.success) {
    throw new Error(response.message || "Unable to update message status.");
  }

  return response;
}

// Get a logged-in user's saved cart
export async function getRemoteCart(userId) {
  try {
    const doc = await databases.getDocument(databaseId, cartTblId, userId);
    return JSON.parse(doc.cartJson || "[]");
  } catch (error) {
    if (error.code === 404) return [];
    throw error;
  }
}

// Save a logged-in user's cart (only that user can read or change it)
export async function saveRemoteCart(userId, items) {
  const cartJson = JSON.stringify(items);

  try {
    return await databases.updateDocument(databaseId, cartTblId, userId, {
      cartJson,
    });
  } catch (error) {
    if (error.code === 404) {
      return await databases.createDocument(
        databaseId,
        cartTblId,
        userId,
        { cartJson },
        [
          Permission.read(Role.user(userId)),
          Permission.update(Role.user(userId)),
          Permission.delete(Role.user(userId)),
        ],
      );
    }
    throw error;
  }
}

export async function getRemoteWishlist(userId) {
  try {
    const doc = await databases.getDocument(databaseId, wishlistTblId, userId);
    return JSON.parse(doc.wishlistJson || "[]");
  } catch (error) {
    if (error.code === 404) return [];
    throw error;
  }
}

export async function saveRemoteWishlist(userId, items) {
  const wishlistJson = JSON.stringify(items);

  try {
    return await databases.updateDocument(databaseId, wishlistTblId, userId, {
      wishlistJson,
    });
  } catch (error) {
    if (error.code === 404) {
      return await databases.createDocument(
        databaseId,
        wishlistTblId,
        userId,
        { wishlistJson },
        [
          Permission.read(Role.user(userId)),
          Permission.update(Role.user(userId)),
          Permission.delete(Role.user(userId)),
        ],
      );
    }
    throw error;
  }
}
