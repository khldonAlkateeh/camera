import {
  View,
  Text,
  ActivityIndicator,
  Pressable,
  Image,
  Alert,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  CameraView,
  CameraType,
  useCameraPermissions,
  useMicrophonePermissions,
} from "expo-camera";
import { use, useEffect, useRef, useState } from "react";
import { router, Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { File, Directory, Paths } from "expo-file-system";
import { LocalRouteParamsContext } from "expo-router/build/Route";
import { useVideoPlayer, VideoView } from "expo-video";

export default function CameraScreen() {
  const [facing, setFacing] = useState("back");
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [micPermission, requestMicPermission] = useMicrophonePermissions();
  const [photoUrl, setPhotoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [photoDirectory, setPhotoDirectory] = useState();
  const [isRecording, setIsRecording] = useState(false);
  const [mode, setMode] = useState("picture"); // تبديل بين picture و video

  const cameraRef = useRef();

  // إنشاء player جديد فقط عندما يتغير videoUrl
  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
    player.play();
  });

  useEffect(() => {
    if (
      cameraPermission &&
      !cameraPermission?.granted &&
      cameraPermission.canAskAgain
    ) {
      requestCameraPermission();
    }
    if (micPermission && !micPermission?.granted && micPermission.canAskAgain) {
      requestMicPermission();
    }
  }, [cameraPermission, micPermission]);

  useEffect(() => {
    const initDirectory = async () => {
      const photoDirectory = new Directory(`${Paths.document.uri}/Camera`);
      const exists = await photoDirectory.exists;
      if (!exists) {
        await photoDirectory.create();
      }

      setPhotoDirectory(photoDirectory);
    };
    initDirectory();
  }, []);

  if (!cameraPermission?.granted) {
    return <ActivityIndicator size="large" color="#0000ff" />;
  }

  const toggleFacing = () => {
    setFacing((current) => (current == "back" ? "front" : "back"));
  };

  // منطق الضغط المحدث
  const handlePress = async () => {
    if (isRecording) {
      // إيقاف التسجيل
      try {
        cameraRef.current?.stopRecording();
        setIsRecording(false);
        setMode("picture"); // العودة لوضع الصور
      } catch (error) {
        setIsRecording(false);
        setMode("picture");
      }
    } else {
      // التقاط صورة
      await takePhoto();
    }
  };

  const takePhoto = async () => {
    try {
      // التأكد من أن الوضع picture
      if (mode !== "picture") {
        setMode("picture");
        // انتظار قليل للتأكد من تطبيق التغيير
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      const data = await cameraRef.current?.takePictureAsync({
        quality: 1,
        base64: false,
        skipProcessing: false,
      });

      setPhotoUrl(data.uri);
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("خطأ", "فشل في التقاط الصورة");
    }
  };

  // تسجيل فيديو عند الضغط المطول
  const handleLongPress = async () => {
    if (!isRecording) {
      await recordVideo();
    }
  };

  const saveMedia = async (url) => {
    const fileName = url.split("/").pop();
    const destinationFile = new File(`${Paths.cache.uri}/Camera`, fileName);
    await destinationFile.move(photoDirectory);
    router.back();
  };

  const recordVideo = async () => {
    try {
      // تغيير الوضع إلى video
      setMode("video");
      setIsRecording(true);

      // انتظار قليل للتأكد من تطبيق التغيير
      await new Promise((resolve) => setTimeout(resolve, 200));

      const data = await cameraRef.current?.recordAsync({
        maxDuration: 60,
        quality: "720p",
        mute: false,
      });

      if (data && data.uri) {
        setVideoUrl(data.uri);
        setIsRecording(false);
      }
    } catch (error) {
      console.error("Error recording video:", error);
      setIsRecording(false);
      setMode("picture");
      Alert.alert("خطأ", "فشل في تسجيل الفيديو");
    }
  };

  // عرض النتيجة (صورة أو فيديو)
  if (photoUrl || videoUrl) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        {photoUrl && (
          <Image
            source={{ uri: photoUrl }}
            style={{ width: "100%", height: "100%" }}
            resizeMode="contain"
          />
        )}
        {videoUrl && (
          <View style={{ flex: 1, backgroundColor: "#000" }}>
            <VideoView
              style={{
                flex: 1,
                width: "100%",
                height: "100%",
              }}
              player={player}
              allowsFullscreen={true}
              allowsPictureInPicture={true}
              contentFit="cover"
              nativeControls={false}
              loop
            />
          </View>
        )}

        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            paddingTop: 50,
            paddingHorizontal: 20,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Pressable
            onPress={() => {
              setPhotoUrl("");
              setVideoUrl("");
              if (player) {
                player.pause();
              }
            }}
            style={{ padding: 10 }}
          >
            <Ionicons name="arrow-back" size={30} color="white" />
          </Pressable>

          <Pressable
            onPress={() => saveMedia(photoUrl || videoUrl)}
            style={{
              backgroundColor: "#ef4444",
              paddingHorizontal: 20,
              paddingVertical: 10,
              borderRadius: 8,
            }}
          >
            <Text style={{ color: "white", fontWeight: "bold" }}>حفظ</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <CameraView
        ref={cameraRef}
        mode={mode} // تبديل بين picture و video
        style={{ flex: 1 }}
        facing={facing}
      />

      <View
        style={{
          position: "absolute",
          bottom: 80,
          left: 0,
          right: 0,
          backgroundColor: "rgba(0,0,0,0.3)",
          paddingVertical: 40,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1 }} />

        <View style={{ flex: 1, alignItems: "center" }}>
          <Pressable
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: isRecording ? "#ef4444" : "white",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={handlePress}
            onLongPress={handleLongPress}
            delayLongPress={800} // وقت أطول للضغط المطول
          >
            {/* {isRecording ? (
              <View
                style={{
                  width: 24,
                  height: 24,
                  backgroundColor: "white",
                  borderRadius: 4,
                }}
              />
            ) : (
              <View
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: "white",
                }}
              />
            )} */}
          </Pressable>
        </View>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Pressable onPress={toggleFacing} style={{ padding: 10 }}>
            <MaterialCommunityIcons
              name="camera-flip-outline"
              size={40}
              color="white"
            />
          </Pressable>
        </View>
      </View>

      <View style={{ position: "absolute", top: 50, left: 20 }}>
        <Pressable onPress={() => router.back()} style={{ padding: 10 }}>
          <Ionicons name="arrow-back" size={30} color="white" />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
