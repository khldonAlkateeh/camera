import { Link, useFocusEffect } from "expo-router";
import { View, Text, Pressable, FlatList } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";
import { SafeAreaView } from "react-native-safe-area-context";
import { Directory, File, Paths } from "expo-file-system";
import { useEffect, useState } from "react";
import { useCallback } from "react";
import ImageItem from "../component/imageItem";
import Item from "../component/imageItem";
import { useVideoPlayer, VideoView } from "expo-video";

export default function HomeScreen() {
  const [files, setFiles] = useState();
  const [videoUrl, setVideoUrl] = useState();

  useFocusEffect(
    useCallback(() => {
      const loadFiles = async () => {
        const filesDir = new Directory(`${Paths.document.uri}/Camera`);
        const files = await filesDir.list();

        setFiles(files);
      };

      loadFiles();
    }, [])
  );

  return (
    <SafeAreaView className="flex-1">
      <FlatList
        data={files}
        numColumns={3}
        columnWrapperClassName="gap-2"
        contentContainerClassName="flex-1  gap-2 p-2 pt-8"
        renderItem={({ item }) => <Item uri={item.uri} type={item.type} />}
      />
      <Link href={"/camera"} asChild hitSlop={20}>
        <Pressable className="bg-blue-500 w-16 h-16 rounded-full items-center justify-center absolute bottom-20 right-5">
          <AntDesign name="camera" size={24} color="white" />
        </Pressable>
      </Link>
    </SafeAreaView>
  );
}
