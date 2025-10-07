import { Link } from "expo-router";
import { Image, Pressable, View } from "react-native";
import path from "path";
import { useEffect, useState } from "react";
import { useVideoPlayer, VideoView } from "expo-video";
import Entypo from "@expo/vector-icons/Entypo";
export default function Item({ uri, type }) {
  const fileName = path.parse(uri).base;
  const player = useVideoPlayer(uri, async (player) => {
    player.loop = false;
  });

  return (
    <Link href={`/${fileName}`} asChild>
      <Pressable className="flex-1 max-w-[33.30%]">
        {type == "image/jpeg" ? (
          <Image source={{ uri: uri }} className="aspect-[3/4] rounded-lg" />
        ) : (
          <>
            <VideoView
              style={{ width: "100%", aspectRatio: 3 / 4, borderRadius: 12 }}
              player={player}
              contentFit="cover"
              allowsPictureInPicture
              nativeControls={false}
            />
            <Entypo
              className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%]"
              name="controller-play"
              size={50}
              color="white"
            />
          </>
        )}
      </Pressable>
    </Link>
  );
}
