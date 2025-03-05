import React from "react";
import { Signal, Wifi, Battery } from "lucide-react";

const MobilePreview = () => {
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const getPreviewMessages = () => [
    { text: "Hello!", isSender: true },
    { text: "Hi! How are you?", isSender: false },
  ];

  return (
    <div className="w-1/2 flex justify-center">
      <div className="border-8 border-black rounded-3xl bg-white shadow-lg w-80 relative">
        {/* Top Notch */}
        <div className="absolute top-0 left-0 right-0 bg-black h-2 w-full rounded-t-xl"></div>

        {/* Status Bar */}
        <div className="bg-white px-4 py-2 flex justify-between items-center text-xs rounded-t-3xl">
          <div>12:00</div>
          <div className="flex items-center gap-1">
            <Signal className="h-4 w-4 text-black" />
            <Wifi className="h-4 w-4 text-black" />
            <Battery className="h-4 w-4 text-black" />
          </div>
        </div>

        {/* Current Date */}
        <div className="bg-gray-200 text-center py-1 text-sm text-gray-700 font-medium">
          {currentDate}
        </div>

        {/* Messages Container */}
        <div className="p-4 space-y-3 h-96 overflow-y-auto bg-gray-100">
          {getPreviewMessages().map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.isSender ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`relative max-w-[80%] px-4 py-2 rounded-2xl text-black ${
                  message.isSender
                    ? "bg-blue-500 text-white"
                    : "bg-gray-200 text-black"
                }`}
              >
                <div className="text-sm">{message.text}</div>
                <div
                  className={`text-xs mt-1 ${
                    message.isSender ? "text-gray-200" : "text-gray-500"
                  }`}
                >
                  Delivered
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="bg-gray-50 px-4 py-3 flex items-center gap-2 border-t rounded-b-3xl">
          <input
            type="text"
            placeholder="iMessage"
            className="flex-1 bg-gray-200 rounded-full px-4 py-2 text-sm text-gray-700 outline-none"
          />
          <button className="bg-blue-500 text-white px-3 py-2 rounded-full text-sm">
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobilePreview;
