
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notificationService";

const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  "http://localhost:5000";

const NotificationBell = ({ user }) => {
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const userId = user?._id || user?.id;

  // Load notifications from MongoDB.
  useEffect(() => {
    if (!userId) return;

    let cancelled = false;

    const loadNotifications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getNotifications({
          page: 1,
          limit: 20,
        });

        if (!cancelled) {
          setNotifications(data.notifications || []);
          setUnreadCount(data.unreadCount || 0);
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
            "Unable to load notifications."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Establish a private Socket.IO connection.
  
  useEffect(() => {
    if (!userId) return;

    const token = localStorage.getItem("token");

    if (!token) {
      console.error("Socket: Token not found");
      return;
    }

    const socket = io(SOCKET_URL, {
      auth: {
        token,
      },
    });

    socket.on("connect", () => {
      console.log(
        `Socket connected: ${user.role} (${userId})`
      );
    });

    socket.on("connect_error", (err) => {
      console.error(
        "Notification socket error:",
        err.message
      );
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    const handleNewNotification = (notification) => {
      if (
        notification.recipient?.toString() !==
        userId.toString()
      ) {
        return;
      }

      setNotifications((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === notification._id
        );

        if (alreadyExists) return previous;

        return [notification, ...previous].slice(0, 20);
      });

      if (!notification.isRead) {
        setUnreadCount((previous) => previous + 1);
      }
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
      socket.disconnect();
    };
  }, [userId, user?.role]);


  const handleMarkRead = async (notification) => {
    if (notification.isRead) return;

    try {
      await markNotificationRead(notification._id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? {
                ...item,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : item
        )
      );

      setUnreadCount((previous) =>
        Math.max(0, previous - 1)
      );

    } catch (err) {
      console.error(
        "Failed to mark notification as read:",
        err
      );
    }
  };

  const handleNotificationClick = async (
    notification
  ) => {
    await handleMarkRead(notification);

    setIsOpen(false);

    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
          readAt: new Date().toISOString(),
        }))
      );

      setUnreadCount(0);

    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to mark notifications as read."
      );
    }
  };

  if (!user) return null;

  return (
    <div className="relative">

      {/* Notification button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className="relative p-2 rounded-lg hover:bg-gray-100"
        aria-label="Notifications"
        aria-expanded={isOpen}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
          <path d="M10 21h4" />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-600 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-12 z-50 w-80 sm:w-96 bg-white border rounded-lg shadow-lg">

          <div className="p-4 border-b flex items-center justify-between">

            <h3 className="font-semibold">
              Notifications
            </h3>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="text-xs text-blue-600 hover:underline"
              >
                Mark all read
              </button>
            )}

          </div>

          <div className="max-h-96 overflow-y-auto">

            {loading ? (
              <p className="p-5 text-center text-gray-500">
                Loading notifications...
              </p>
            ) : error ? (
              <p className="p-5 text-center text-red-600">
                {error}
              </p>
            ) : notifications.length === 0 ? (
              <p className="p-5 text-center text-gray-500">
                No notifications yet.
              </p>
            ) : (

              notifications.map((notification) => (
                <button
                  type="button"
                  key={notification._id}
                  onClick={() =>
                    handleNotificationClick(notification)
                  }
                  className={`w-full text-left p-4 border-b hover:bg-gray-50 ${
                    notification.isRead
                      ? "bg-white"
                      : "bg-blue-50"
                  }`}
                >

                  <div className="flex items-start gap-3">

                    <span
                      className={`mt-1 w-2 h-2 rounded-full ${
                        notification.isRead
                          ? "bg-gray-300"
                          : "bg-blue-600"
                      }`}
                    />

                    <div className="flex-1">

                      <p className="font-medium text-sm">
                        {notification.title}
                      </p>

                      <p className="text-xs text-gray-600 mt-1">
                        {notification.message}
                      </p>

                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(
                          notification.createdAt
                        ).toLocaleString()}
                      </p>

                    </div>

                  </div>

                </button>
              ))

            )}

          </div>

        </div>
      )}

    </div>
  );
};

export default NotificationBell;
