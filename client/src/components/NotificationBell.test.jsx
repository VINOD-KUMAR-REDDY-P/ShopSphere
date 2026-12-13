
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import NotificationBell from "./NotificationBell";

import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../services/notificationService";

// Mock notification APIs.
vi.mock("../services/notificationService", () => ({
  getNotifications: vi.fn(),
  markNotificationRead: vi.fn(),
  markAllNotificationsRead: vi.fn(),
}));

// Mock Socket.IO.
// Mock Socket.IO.
const { mockSocket, socketHandlers } = vi.hoisted(() => {
  const handlers = {};

  return {
    socketHandlers: handlers,
    mockSocket: {
      on: vi.fn((event, callback) => {
        handlers[event] = callback;
      }),
      off: vi.fn(),
      disconnect: vi.fn(),
    },
  };
});

vi.mock("socket.io-client", () => ({
  io: vi.fn(() => mockSocket),
}));

const mockUser = {
  _id: "user123",
  name: "Test Customer",
  role: "customer",
};

const sampleNotification = {
  _id: "notification123",
  recipient: "user123",
  type: "payment_success",
  title: "Payment successful",
  message: "Your payment was successful.",
  link: "/my-orders",
  isRead: false,
  createdAt: "2026-12-10T10:00:00.000Z",
};

const renderComponent = () => {
  return render(
    <MemoryRouter>
      <NotificationBell user={mockUser} />
    </MemoryRouter>
  );
};

describe("NotificationBell", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    localStorage.setItem("token", "test-token");

    Object.keys(socketHandlers).forEach((key) => {
      delete socketHandlers[key];
    });

    getNotifications.mockResolvedValue({
      success: true,
      notifications: [sampleNotification],
      unreadCount: 1,
    });

    markNotificationRead.mockResolvedValue({
      success: true,
    });

    markAllNotificationsRead.mockResolvedValue({
      success: true,
    });
  });

  it("loads the existing notification count", async () => {
    renderComponent();

    await waitFor(() => {
      expect(
        screen.getByText("1")
      ).toBeInTheDocument();
    });

    expect(getNotifications).toHaveBeenCalled();
  });

  it("opens the notification dropdown", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", {
        name: "Notifications",
      })
    );

    expect(
      await screen.findByText("Notifications")
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Payment successful")
    ).toBeInTheDocument();
  });

  it("marks an unread notification as read", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", {
        name: "Notifications",
      })
    );

    const notification = await screen.findByText(
      "Payment successful"
    );

    await user.click(notification);

    await waitFor(() => {
      expect(markNotificationRead).toHaveBeenCalledWith(
        "notification123"
      );
    });
  });

  it("marks all notifications as read", async () => {
    const user = userEvent.setup();

    renderComponent();

    await user.click(
      screen.getByRole("button", {
        name: "Notifications",
      })
    );

    await user.click(
      await screen.findByText("Mark all read")
    );

    await waitFor(() => {
      expect(markAllNotificationsRead).toHaveBeenCalled();
    });
  });

  it("does not display the component without a user", () => {
    const { container } = render(
      <MemoryRouter>
        <NotificationBell user={null} />
      </MemoryRouter>
    );

    expect(container.firstChild).toBeNull();
  });
});
