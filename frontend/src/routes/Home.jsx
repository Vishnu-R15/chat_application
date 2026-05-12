import React, { useEffect, useRef } from "react";
import AllChats from "../components/Home/AllChats";
import ChatBox from "../components/Home/ChatBox";
import { io } from "socket.io-client";
import * as types from "../redux/appReducer/actionType";
import { useDispatch } from "react-redux";

const DEFAULT_BACKEND_URL = "https://chat-app-backend-1gc9.onrender.com";
const ENDPOINT = process.env.REACT_APP_API_ENDPOINT || (window.location.hostname === "localhost" ? `${window.location.protocol}//${window.location.hostname}:8080` : DEFAULT_BACKEND_URL);

const Home = () => {
  const socketRef = useRef(null);
  const dispatch = useDispatch();

  useEffect(() => {
    const userData = JSON.parse(
      localStorage.getItem("chat-app-login-user-data")
    );

    if (!socketRef.current) {
      socketRef.current = io(ENDPOINT, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });
      
      socketRef.current.on("connect", () => {
        console.log("Socket connected");
        socketRef.current.emit("setup", userData);
      });
      
      socketRef.current.on("connection", () => {
        console.log("Socket setup confirmed");
      });
      
      socketRef.current.on("disconnect", () => {
        console.log("Socket disconnected");
      });
      
      dispatch({ type: types.WEB_SOCKET_CONNECTED, payload: socketRef.current });
    }

    return () => {
      // Don't disconnect on unmount to keep socket alive
    };
  }, [dispatch]);

  return (
    <div className="flex flex-wrap justify-between h-screen max-h-full">
      <div className="w-full h-full lg:w-1/4 bg-primary-400 hidden lg:block">
        <AllChats />
      </div>
      <div className="w-full h-full lg:w-3/4 bg-primary-400 p-4">
        <ChatBox />
      </div>
    </div>
  );
};

export default Home;
