const creatUser = document.getElementById("Create-user");
const username = document.getElementById("username");
const userList = document.getElementById("allusers");
const localVideo = document.getElementById("localVideo");
const remoteVideo = document.getElementById("remoteVideo");
const micBtn =  document.getElementById("mic");
const videoBtn =  document.getElementById("video")
const socket = io();

let localStream;
let targetUser = null; // the person we are calling

//  PeerConnection Singleton 
// Singleton PeerConnection
const PeerConnection = (function () {
  let peerConnection;

  const createPeerConnection = () => {
    const config = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
    const pc = new RTCPeerConnection(config);

    // Add local tracks again
    if (localStream) {
      localStream.getTracks().forEach(track => pc.addTrack(track, localStream));
    }

    // Handle remote stream
    pc.ontrack = (event) => {
      remoteVideo.srcObject = event.streams[0];
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && targetUser) {
        socket.emit("ice-candidate", { to: targetUser, candidate: event.candidate });
      }
    };

    peerConnection = pc;
    return pc;
  };

  return {
    getInstance: () => {
      if (!peerConnection) {
        peerConnection = createPeerConnection();
      }
      return peerConnection;
    },

    disconnect: () => {
  if (peerConnection) {
    // Notify remote BEFORE closing
    if (targetUser) {
      socket.emit("user-disconnect", targetUser);
    }

    peerConnection.close();
    peerConnection = null;
    targetUser = null;
  }

  // Stop remote video only
  if (remoteVideo.srcObject) {
    remoteVideo.srcObject.getTracks().forEach(track => track.stop());
    remoteVideo.srcObject = null;
  }
}

  };
})();


//  Join User 
creatUser.addEventListener("click", () => {
  if (username.value !== "") {
    socket.emit("join-user", username.value);
    document.querySelector(".username-input").style.display = "none";
  }
});

//  Update User List 
socket.on("joined", (allUsers) => {
  userList.innerHTML = "";

  for (const user in allUsers) {
    let li = document.createElement("li");
    li.textContent = `${user} ${user === username.value ? "(You)" : ""}`;

    if (user !== username.value) {
      let button = document.createElement("button");
      let img = document.createElement("img");

      button.classList.add("call-btn");
      img.setAttribute("src", "/image/phone.svg");
      img.setAttribute("height", 20);

      button.addEventListener("click", () => {
        startCall(user);
      });

      button.appendChild(img);
      li.appendChild(button);
    }

    userList.appendChild(li);
  }
});

//  Handle Offer 
socket.on("offer", async ({ from, offer }) => {
  targetUser = from;
  const pc = PeerConnection.getInstance();

  await pc.setRemoteDescription(new RTCSessionDescription(offer));
  const answer = await pc.createAnswer();
  await pc.setLocalDescription(answer);

  socket.emit("answer", {
    from: username.value,
    to: from,
    answer: pc.localDescription,
  });
});

//  Handle Answer 
socket.on("answer", async ({ from, answer }) => {
  const pc = PeerConnection.getInstance();
  await pc.setRemoteDescription(new RTCSessionDescription(answer));
});

//  Handle ICE Candidate 
socket.on("ice-candidate", async ({ candidate }) => {
  const pc = PeerConnection.getInstance();
  try {
    await pc.addIceCandidate(new RTCIceCandidate(candidate));
  } catch (err) {
    console.error("Error adding received ICE candidate", err);
  }
});

//  Start Call 
const startCall = async (user) => {
  targetUser = user;
  const pc = PeerConnection.getInstance();

  const offer = await pc.createOffer();
  await pc.setLocalDescription(offer);

  socket.emit("offer", {
    from: username.value,
    to: user,
    offer: pc.localDescription,
  });
};

//  Start Local Video 
const startMyVideo = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localStream = stream;
    localVideo.srcObject = stream;
  } catch (error) {
    console.error("Error accessing media devices:", error);
  }
};

startMyVideo();


document.getElementById('end-call-btn').addEventListener('click', function(e) {
  PeerConnection.disconnect();

});



socket.on("peer-disconnected", () => {
  if (PeerConnection.getInstance()) {
    PeerConnection.disconnect(); // reset
  }

  // Stop remote video
  if (remoteVideo.srcObject) {
    remoteVideo.srcObject.getTracks().forEach(track => track.stop());
    remoteVideo.srcObject = null;
  }
});


videoBtn.addEventListener("click",()=>{
const videoTrack = localStream.getVideoTracks()[0];

if (videoTrack.enabled) {
  videoTrack.enabled = false;  // turn off video
  videoBtn.style.backgroundColor = "red";

} else {
  videoTrack.enabled = true;   // turn on video
  videoBtn.style.backgroundColor = "green";

}

})

micBtn.addEventListener("click",()=>{
const audioTrack = localStream.getAudioTracks()[0];

if (audioTrack.enabled) {
  audioTrack.enabled = false;  // mute mic
  micBtn.style.backgroundColor = "red";
} else {
  audioTrack.enabled = true;   // unmute mic
  micBtn.style.backgroundColor = "green";

}


})



// Initialize Vanta.js background
    VANTA.GLOBE({
      el: "#vanta-globe",
      mouseControls: true,
      touchControls: true,
      gyroControls: false,
      minHeight: 200.00,
      minWidth: 200.00,
      scale: 1.00,
      scaleMobile: 1.00,
      color: 0x6366f1,
      backgroundColor: 0x1e1b4b
    });

    // Initialize feather Icons
    feather.replace();

  
    document.addEventListener('DOMContentLoaded', function() {
      
      // Demo functionality
      document.getElementById('demo-call')?.addEventListener('click', function() {
        document.getElementById('welcome-screen').classList.add('hidden');
        document.getElementById('local-video-container').classList.remove('hidden');
        document.getElementById('remote-video-container').classList.remove('hidden');
        document.getElementById('remote-username').textContent = "Demo Contact";
      });
    });
