"use client";

import axios from "axios";
import { useEffect } from "react";

/** Marks notifications as read once the page has been opened. New ones stay highlighted until the next visit. */
const MarkRead = () => {
  useEffect(() => {
    axios.patch("/api/notifications", {}).catch((err) => console.log("Failed to mark as read", err));
  }, []);
  return null;
};

export default MarkRead;
