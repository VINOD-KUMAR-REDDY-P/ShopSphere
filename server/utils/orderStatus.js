const getOverallOrderStatus = (items) => {
  if (!items.length) {
    return "cancelled";
  }

  const statuses = items.map(
    (item) => item.fulfillmentStatus || "confirmed"
  );

  const activeStatuses = statuses.filter(
    (status) => status !== "cancelled"
  );

  if (activeStatuses.length === 0) {
    return "cancelled";
  }

  if (activeStatuses.length !== statuses.length) {
    return "partially_cancelled";
  }

  if (activeStatuses.every((status) => status === "delivered")) {
    return "delivered";
  }

  if (activeStatuses.every((status) => status === "shipped" || status === "delivered")) {
    return "shipped";
  }

  if (activeStatuses.every((status) => status === "processing")) {
    return "processing";
  }

  if (activeStatuses.every((status) => status === "confirmed")) {
    return "confirmed";
  }

  // Mixed progress across different sellers
  return "processing";
};

module.exports = getOverallOrderStatus;