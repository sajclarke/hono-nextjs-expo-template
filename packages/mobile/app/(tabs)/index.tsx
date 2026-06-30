import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useMockPosts } from "@/src/mocks/useMockPosts";
import { usePosts } from "@/src/hooks/usePosts";
import { Card } from "@/src/components/Card";
import { EmptyComponent } from "@/src/components/EmptyComponent";
import { colors } from "@/src/styles";

/** Toggle to false once the real API is running. */
const USE_MOCK = true;

export default function FeedScreen() {
  const mock = useMockPosts();
  const live = usePosts();
  const { posts, isLoading, error, refresh } = USE_MOCK ? mock : live;

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={posts.length === 0 ? styles.empty : styles.content}
      data={posts}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <Card item={item} />}
      ListEmptyComponent={<EmptyComponent message="No sightings reported yet" />}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={() => {
            void refresh();
          }}
          tintColor={colors.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: colors.background },
  content: { paddingVertical: 10 },
  empty: { flex: 1 },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
  },
  errorText: { color: colors.danger, fontSize: 14, textAlign: "center", marginHorizontal: 24 },
});
