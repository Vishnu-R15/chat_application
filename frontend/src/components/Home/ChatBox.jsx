import React, { useEffect, useState, useRef } from 'react';
import { BsEmojiSmile } from 'react-icons/bs';
import Message from './ChatBox/Mesaage';
import ChatHeader from './ChatBox/ChatHeader';
import { useDispatch, useSelector } from 'react-redux';
import logo from '../../assets/white-logo.png';
import { toast, ToastContainer } from 'react-toastify';
import ScrollableFeed from 'react-scrollable-feed'
import { sendMessage, setWebSocketReceivedMessage } from '../../redux/appReducer/action';

const EMOJI_LIST = ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😒', '😏', '😬', '🤐', '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🤨', '😐', '😑', '😠', '😡', '🤬', '😈', '👿', '💀', '☠️', '💩', '🤡', '👹', '👺', '👻', '👽', '👾', '🤖'];

export default function ChatBox() {
  const selectedUserForChat = useSelector((state) => state.appReducer.selectedUserForChat);
  const sendMessageSuccess = useSelector((state) => state.appReducer.sendMessageSuccess);
  const sendMessageFail = useSelector((state) => state.appReducer.sendMessageFail);
  const sendMessageObj = useSelector((state) => state.appReducer.sendMessageObj);
  const sendMessageProcessing = useSelector((state) => state.appReducer.sendMessageProcessing);

  const notficationsMessages = useSelector((state) => state.appReducer.notficationsMessages);
  const getMessageProcessing = useSelector((state) => state.appReducer.getMessageProcessing);
  const getMessageData = useSelector((state) => state.appReducer.getMessageData);
  const webSocket = useSelector((state) => state.appReducer.webSocket)

  const [userInput, setUserInput] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const emojiPickerRef = useRef(null);
  const selectedUserForChatRef = useRef(selectedUserForChat);
  const getMessageDataRef = useRef(getMessageData);
  const notficationsMessagesRef = useRef(notficationsMessages);
  const dispatch = useDispatch();

  // Keep refs up to date with current values
  useEffect(() => {
    selectedUserForChatRef.current = selectedUserForChat;
    getMessageDataRef.current = getMessageData;
    notficationsMessagesRef.current = notficationsMessages;
  }, [selectedUserForChat, getMessageData, notficationsMessages]);

  const handleSendMessage = () => {
    let obj = {
      content: userInput.trim(),
      chatId: selectedUserForChat._id
    };

    if (!obj.content) {
      toast.warn('Write something to send', { position: toast.POSITION.BOTTOM_LEFT });
    } else {
      dispatch(sendMessage(obj));
    }
  };

  const handleEmojiClick = (emoji) => {
    setUserInput(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  // Setup socket listener once
  useEffect(() => {
    if (!webSocket || typeof webSocket.on !== 'function') {
      return;
    }

    const handleNewMessageReceived = (newMessageRec) => {
      dispatch(setWebSocketReceivedMessage(getMessageDataRef.current, newMessageRec, notficationsMessagesRef.current, selectedUserForChatRef.current));
    };

    webSocket.on("message received", handleNewMessageReceived);

    return () => {
      webSocket.off("message received", handleNewMessageReceived);
    };
  }, [webSocket, dispatch]);

  useEffect(() => {
    if (selectedUserForChat && webSocket && typeof webSocket.emit === 'function') {
      webSocket.emit("join chat", selectedUserForChat._id);
    }
  }, [selectedUserForChat, webSocket]);

  useEffect(() => {
    if (!sendMessageProcessing && !sendMessageFail && sendMessageSuccess) {
      setUserInput("");
      if (webSocket && typeof webSocket.emit === 'function') {
        webSocket.emit("new message", sendMessageObj);
      }
      dispatch(setWebSocketReceivedMessage(getMessageDataRef.current, sendMessageObj, notficationsMessagesRef.current, selectedUserForChatRef.current));
    }

    if (!sendMessageProcessing && sendMessageFail && !sendMessageSuccess) {
      toast.error('Message not sent. Try again.', { position: toast.POSITION.BOTTOM_LEFT });
    }
  }, [sendMessageSuccess, sendMessageFail, sendMessageProcessing, webSocket, dispatch, sendMessageObj]);

  if (!selectedUserForChat) {
    return (
      <div className="flex flex-col h-4/5 mt-8 bg-primary-600 rounded-lg px-4 py-2 pb-4">
        <div className="flex flex-col items-center justify-center h-full">
          <img className="w-20 h-20 mr-2" src={logo} alt="logo" />
          <p className="text-white">Enjoy Your Chat!</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ChatHeader />

      <div className="flex flex-col h-4/5 bg-primary-800 rounded-bl-lg rounded-br-lg px-4 py-2 pb-4">
        <div className="flex h-full flex-col max-h-[75vh] overflow-y-auto bg-primary-400  rounded-lg mb-2">
          {getMessageProcessing && (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white"></div>
              <span className="mr-2 text-white">Loading Messages</span>
            </div>
          )}

          <ScrollableFeed>
            {Array.isArray(getMessageData) && getMessageData.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full">
                <img className="w-20 h-20 mr-2" src={logo} alt="logo" />
                <p className="text-white">Start Chating!</p>
              </div>
            ) : (
              Array.isArray(getMessageData) && getMessageData.map((item) => (
                <Message item={item} key={item._id} />
              ))
            )}
          </ScrollableFeed>

        </div>

        <div className="relative mt-2 flex gap-2">
          <input
            disabled={sendMessageProcessing}
            value={userInput}
            onChange={(e) => { setUserInput(e.target.value) }}
            type="text"
            className="border border-gray-300 bg-primary-50 text-primary-900 font-semibold sm:text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 flex-1 p-2.5"
            placeholder="Type your message..."
            onKeyPress={(e) => {
              if (e.key === 'Enter' && !sendMessageProcessing) {
                handleSendMessage();
              }
            }}
          />
          <div className="relative" ref={emojiPickerRef}>
            <button 
              type="button" 
              className="hover:bg-primary-200 p-2 rounded text-primary-800 h-full"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              title="Add emoji"
            >
              <BsEmojiSmile className="w-5 h-5" />
            </button>
            {showEmojiPicker && (
              <div className="absolute bottom-12 left-0 bg-white border border-gray-300 rounded-lg shadow-lg p-2 grid grid-cols-8 gap-1 w-80 z-50">
                {EMOJI_LIST.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    className="text-2xl hover:bg-gray-200 p-1 rounded cursor-pointer"
                    onClick={() => handleEmojiClick(emoji)}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            disabled={sendMessageProcessing}
            type="button"
            className="rounded-lg hover:bg-primary-700 bg-primary-800 text-primary-100 focus:outline-none px-4 py-2 font-semibold"
            onClick={handleSendMessage}
          >
            {sendMessageProcessing ? (
              <div className="flex items-center justify-center gap-1">
                <span>Sending</span>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              </div>
            ) : (
              'Send'
            )}
          </button>
        </div>
      </div>

      <ToastContainer />
    </>
  );
}
