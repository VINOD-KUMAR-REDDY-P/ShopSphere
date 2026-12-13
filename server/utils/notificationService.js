
const Notification = require("../models/Notification");
const { getIO } = require("../config/socket");

// Create and send one notification.
const createNotification = async ({
  recipient,
  type,
  title,
  message,
  link = "",
  data = {},
}) => {
  try {
    const notification = await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
      data,
    });

    const io = getIO();

    // Send only to the intended recipient.
    io.to(`user:${recipient.toString()}`).emit(
      "notification:new",
      notification
    );

    return notification;

  } catch (error) {
    // A notification failure must not undo a completed payment
    // or an already-updated order.
    console.error(
      "Notification creation failed:",
      error.message
    );

    return null;
  }
};

// Create notifications for multiple recipients.
const createNotifications = async (
  recipients,
  notificationData
) => {
  const uniqueRecipients = [
    ...new Set(
      recipients
        .filter(Boolean)
        .map((id) => id.toString())
    ),
  ];

  const results = await Promise.all(
    uniqueRecipients.map((recipient) =>
      createNotification({
        recipient,
        ...notificationData,
      })
    )
  );

  return results.filter(Boolean);
};

module.exports = {
  createNotification,
  createNotifications,
};
