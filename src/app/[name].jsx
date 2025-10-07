import { router, Stack, useLocalSearchParams } from "expo-router";
import { Alert, Image, Pressable, Text, View } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { File, Directory, Paths } from "expo-file-system";
import path from "path";
import { useEffect, useState } from "react";
import { useVideoPlayer, VideoView } from "expo-video";
import Entypo from "@expo/vector-icons/Entypo";
import * as MediaLibrary from "expo-media-library";

export default function DetailedScreen() {
  const [fullPath, setFullPath] = useState();
  const { name } = useLocalSearchParams();
  const [mediaType, setMediaType] = useState();
  const [permissionResponse, requestPermission] = MediaLibrary.usePermissions();

  useEffect(() => {
    const getMediaType = (mediaNmae) => {
      const videoExtension = ["mp4", "mov"];
      return videoExtension.includes(
        path.extname(mediaNmae).toLowerCase().replace(".", "")
      )
        ? "video"
        : "photo";
    };

    setMediaType(getMediaType(name));
  }, [fullPath]);

  const player = useVideoPlayer(
    mediaType === "video" ? (fullPath ?? undefined) : undefined,
    async (player) => {
      player.loop = false;
      player.play();
    }
  );

  useEffect(() => {
    const fullPath = `${Paths.document.uri}/Camera/${name}`;
    setFullPath(fullPath);
  }, []);

  const deleteFile = async () => {
    const file = new File(fullPath);
    const exists = await file.exists;

    if (exists) {
      await file.delete();
    }
    router.back();
  };
  const onSave = async () => {
    if (permissionResponse?.status !== "granted") {
      await requestPermission();
    }
    const asset = await MediaLibrary.saveToLibraryAsync(fullPath);
    Alert.alert("saved!", "it was saved");
    router.back();
  };

  return (
    <View>
      <Stack.Screen
        options={{
          title: "media",
          headerTitleAlign: "center",
          headerRight: () => (
            <Pressable onPress={deleteFile} className="flex-row gap-2">
              <AntDesign name="delete" size={24} color="#FF2E2E" />
              <Entypo name="save" size={24} color="black" onPress={onSave} />
            </Pressable>
          ),
        }}
      />
      {mediaType === "photo" && fullPath && (
        <Image source={{ uri: fullPath }} className="w-full h-full" />
      )}
      {mediaType === "video" && fullPath && (
        <VideoView
          style={{ width: "100%", height: "100%" }}
          player={player}
          contentFit="cover"
          nativeControls={true}
        />
      )}
    </View>
  );
}
