import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Colors } from "@/constants/colors";
import {
    PostedProduce,
    PostedRequirement,
    useAuth,
} from "@/context/AuthContext";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    Alert,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function UnifiedAddScreen() {
  const {
    user,
    postedProduce,
    postedRequirements,
    addPostedProduce,
    addPostedRequirement,
    removePostedProduce,
    removePostedRequirement,
  } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const mode = (params.mode as string) || "menu"; // 'menu', 'produce', or 'requirement'

  // Produce fields
  const [cropName, setCropName] = useState("");
  const [volumeKg, setVolumeKg] = useState("");
  const [harvestDate, setHarvestDate] = useState("");
  const [quality, setQuality] = useState("");
  const [price, setPrice] = useState("");

  // Requirement fields
  const [commodity, setCommodity] = useState("");
  const [buyerVolume, setBuyerVolume] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [radiusKm, setRadiusKm] = useState("");
  const [location, setLocation] = useState(user?.location || "");

  const [loading, setLoading] = useState(false);

  // Image states
  const [produceImage, setProduceImage] = useState<string | null>(null);
  const [requirementImage, setRequirementImage] = useState<string | null>(null);

  const handleSubmitProduce = async () => {
    setLoading(true);
    try {
      if (!cropName || !volumeKg || !harvestDate || !quality) {
        Alert.alert("Error", "Please fill in all required fields");
        setLoading(false);
        return;
      }

      // Add to posted items via AuthContext
      const newItem: PostedProduce = {
        id: Date.now().toString(),
        cropName,
        volumeKg,
        harvestDate,
        quality,
        price,
        imageUri: produceImage || undefined,
        postedAt: "just now",
      };
      addPostedProduce(newItem);

      Alert.alert(
        "Success",
        `Added ${cropName} to your inventory! Check Matches to see buyers interested.`,
      );
      setCropName("");
      setVolumeKg("");
      setHarvestDate("");
      setQuality("");
      setPrice("");
      setProduceImage(null);
    } catch (e) {
      Alert.alert("Error", "Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitRequirement = async () => {
    setLoading(true);
    try {
      if (
        !commodity ||
        !buyerVolume ||
        !preferredDate ||
        !radiusKm ||
        !location
      ) {
        Alert.alert("Error", "Please fill in all required fields");
        setLoading(false);
        return;
      }

      // Add to posted items via AuthContext
      const newItem: PostedRequirement = {
        id: Date.now().toString(),
        commodity,
        buyerVolume,
        preferredDate,
        radiusKm,
        location,
        imageUri: requirementImage || undefined,
        postedAt: "just now",
      };
      addPostedRequirement(newItem);

      Alert.alert(
        "Success",
        `Posted requirement for ${commodity}! Check Matches to see suppliers.`,
      );
      setCommodity("");
      setBuyerVolume("");
      setPreferredDate("");
      setRadiusKm("");
      setLocation("");
      setRequirementImage(null);
    } catch (e) {
      Alert.alert("Error", "Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  const deleteProduceItem = (id: string) => {
    Alert.alert(
      "Delete Produce",
      "Are you sure you want to delete this produce listing?",
      [
        { text: "Cancel", onPress: () => {} },
        {
          text: "Delete",
          onPress: () => {
            removePostedProduce(id);
            Alert.alert("Deleted", "Produce listing removed.");
          },
          style: "destructive",
        },
      ],
    );
  };

  const deleteRequirementItem = (id: string) => {
    Alert.alert(
      "Delete Requirement",
      "Are you sure you want to delete this requirement?",
      [
        { text: "Cancel", onPress: () => {} },
        {
          text: "Delete",
          onPress: () => {
            removePostedRequirement(id);
            Alert.alert("Deleted", "Requirement removed.");
          },
          style: "destructive",
        },
      ],
    );
  };

  const pickProduceImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setProduceImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const pickRequirementImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setRequirementImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pick image");
    }
  };

  if (mode === "menu") {
    return (
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>What would you like to do?</Text>
          <Text style={styles.subtitle}>Choose an option below</Text>
        </View>

        <View style={styles.menuContainer}>
          <Button
            title="📝 Post a Requirement"
            onPress={() => router.push("/add?mode=requirement")}
            style={styles.menuBtn}
          />
          <Text style={styles.menuBtnText}>Tell farmers what you need</Text>

          <Button
            title="➕ Add Produce"
            onPress={() => router.push("/add?mode=produce")}
            style={styles.menuBtn}
          />
          <Text style={styles.menuBtnText}>List your produce for buyers</Text>
        </View>

        {/* My Postings Section */}
        <View style={styles.myPostingsContainer}>
          <Text style={styles.sectionLabel}>My Postings</Text>

          {/* Posted Produce */}
          {postedProduce.length > 0 && (
            <View style={styles.subsection}>
              <Text style={styles.subsectionTitle}>
                🌾 Produce Listed ({postedProduce.length})
              </Text>
              {postedProduce.map((item) => (
                <View key={item.id} style={styles.itemCard}>
                  {item.imageUri && (
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.itemImage}
                    />
                  )}
                  <View style={styles.itemHeader}>
                    <View>
                      <Text style={styles.itemName}>{item.cropName}</Text>
                      <Text style={styles.itemMeta}>
                        {item.volumeKg}kg • {item.quality}
                      </Text>
                    </View>
                    <Pressable
                      style={styles.deleteBtn}
                      onPress={() => deleteProduceItem(item.id)}
                    >
                      <Text style={styles.deleteBtnText}>🗑️</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.itemTime}>Posted {item.postedAt}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Posted Requirements */}
          {postedRequirements.length > 0 && (
            <View style={styles.subsection}>
              <Text style={styles.subsectionTitle}>
                📋 Requirements Posted ({postedRequirements.length})
              </Text>
              {postedRequirements.map((item) => (
                <View key={item.id} style={styles.itemCard}>
                  {item.imageUri && (
                    <Image
                      source={{ uri: item.imageUri }}
                      style={styles.itemImage}
                    />
                  )}
                  <View style={styles.itemHeader}>
                    <View>
                      <Text style={styles.itemName}>{item.commodity}</Text>
                      <Text style={styles.itemMeta}>
                        {item.buyerVolume}kg • {item.location}
                      </Text>
                    </View>
                    <Pressable
                      style={styles.deleteBtn}
                      onPress={() => deleteRequirementItem(item.id)}
                    >
                      <Text style={styles.deleteBtnText}>🗑️</Text>
                    </Pressable>
                  </View>
                  <Text style={styles.itemTime}>Posted {item.postedAt}</Text>
                </View>
              ))}
            </View>
          )}

          {postedProduce.length === 0 && postedRequirements.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>
                No postings yet. Start by adding produce or requirements above!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    );
  }

  if (mode === "produce") {
    return (
      <ScrollView
        style={styles.page}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.push("/add?mode=menu")}
            style={styles.backBtn}
          >
            <Text style={styles.backBtnText}>← Back</Text>
          </Pressable>
          <Text style={styles.title}>Add Produce</Text>
          <Text style={styles.subtitle}>
            List your fresh produce for buyers
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Produce Details</Text>
          <Input
            label="Crop Name *"
            value={cropName}
            onChangeText={setCropName}
            placeholder="e.g., Tomatoes, Maize"
          />
          <Input
            label="Volume (kg) *"
            value={volumeKg}
            onChangeText={setVolumeKg}
            keyboardType="decimal-pad"
            placeholder="e.g., 500"
          />
          <Input
            label="Harvest Date *"
            value={harvestDate}
            onChangeText={setHarvestDate}
            placeholder="YYYY-MM-DD"
          />
          <Input
            label="Quality Grade *"
            value={quality}
            onChangeText={setQuality}
            placeholder="e.g., Grade A, Premium"
          />
          <Input
            label="Price per kg (optional)"
            value={price}
            onChangeText={setPrice}
            keyboardType="decimal-pad"
            placeholder="e.g., 150"
          />

          {/* Image Picker */}
          <View style={styles.imageSectionContainer}>
            <Text style={styles.imageLabel}>📸 Add Photo (Optional)</Text>
            <Pressable style={styles.imagePickerBtn} onPress={pickProduceImage}>
              <Text style={styles.imagePickerText}>
                {produceImage ? "✓ Photo Selected" : "+ Pick Image"}
              </Text>
            </Pressable>
            {produceImage && (
              <View style={styles.imagePreviewContainer}>
                <Image
                  source={{ uri: produceImage }}
                  style={styles.imagePreview}
                />
                <Pressable
                  style={styles.removeImageBtn}
                  onPress={() => setProduceImage(null)}
                >
                  <Text style={styles.removeImageBtnText}>Remove</Text>
                </Pressable>
              </View>
            )}
          </View>

          <Button
            title="List Produce"
            onPress={handleSubmitProduce}
            loading={loading}
            style={styles.submitBtn}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.push("/add?mode=menu")}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>← Back</Text>
        </Pressable>
        <Text style={styles.title}>Post Requirement</Text>
        <Text style={styles.subtitle}>Tell farmers what you need</Text>
      </View>

      <View style={styles.form}>
        <Text style={styles.sectionTitle}>What You Need</Text>
        <Input
          label="Commodity *"
          value={commodity}
          onChangeText={setCommodity}
          placeholder="e.g., Tomatoes, Maize"
        />
        <Input
          label="Volume Needed (kg) *"
          value={buyerVolume}
          onChangeText={setBuyerVolume}
          keyboardType="decimal-pad"
          placeholder="e.g., 1000"
        />
        <Input
          label="Preferred Delivery Date *"
          value={preferredDate}
          onChangeText={setPreferredDate}
          placeholder="YYYY-MM-DD"
        />
        <Input
          label="Search Radius (km) *"
          value={radiusKm}
          onChangeText={setRadiusKm}
          keyboardType="decimal-pad"
          placeholder="e.g., 50"
        />
        <Input
          label="Location *"
          value={location}
          onChangeText={setLocation}
          placeholder="e.g., Tagum City"
        />

        {/* Image Picker */}
        <View style={styles.imageSectionContainer}>
          <Text style={styles.imageLabel}>📸 Add Photo (Optional)</Text>
          <Pressable
            style={styles.imagePickerBtn}
            onPress={pickRequirementImage}
          >
            <Text style={styles.imagePickerText}>
              {requirementImage ? "✓ Photo Selected" : "+ Pick Image"}
            </Text>
          </Pressable>
          {requirementImage && (
            <View style={styles.imagePreviewContainer}>
              <Image
                source={{ uri: requirementImage }}
                style={styles.imagePreview}
              />
              <Pressable
                style={styles.removeImageBtn}
                onPress={() => setRequirementImage(null)}
              >
                <Text style={styles.removeImageBtnText}>Remove</Text>
              </Pressable>
            </View>
          )}
        </View>

        <Button
          title="Post Requirement"
          onPress={handleSubmitRequirement}
          loading={loading}
          style={styles.submitBtn}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 18, paddingBottom: 28 },
  header: { marginBottom: 20 },
  backBtn: { marginBottom: 12, paddingVertical: 4, paddingHorizontal: 0 },
  backBtnText: { fontSize: 16, fontWeight: "600", color: Colors.primary },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: Colors.primary,
    marginBottom: 6,
  },
  subtitle: { color: Colors.textLight, fontSize: 14 },
  menuContainer: { marginTop: 20 },
  menuBtn: { marginBottom: 16 },
  menuBtnText: {
    color: Colors.textLight,
    fontSize: 13,
    marginBottom: 20,
    marginHorizontal: 4,
  },
  form: { backgroundColor: Colors.card, borderRadius: 14, padding: 16 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginTop: 12,
    marginBottom: 12,
  },
  submitBtn: { marginTop: 16 },

  // My Postings Styles
  myPostingsContainer: {
    marginTop: 32,
  },
  sectionLabel: {
    fontSize: 18,
    fontWeight: "800",
    color: Colors.textDark,
    marginBottom: 16,
  },
  subsection: {
    marginBottom: 20,
  },
  subsectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Colors.primary,
    marginBottom: 12,
  },
  itemCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  itemName: {
    fontSize: 15,
    fontWeight: "700",
    color: Colors.textDark,
    marginBottom: 4,
  },
  itemMeta: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: "500",
  },
  itemTime: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 8,
  },
  deleteBtn: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255, 107, 107, 0.1)",
    borderWidth: 1,
    borderColor: "rgba(255, 107, 107, 0.3)",
  },
  deleteBtnText: {
    fontSize: 16,
  },
  emptyState: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 20,
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 13,
    color: Colors.textLight,
    textAlign: "center",
    fontWeight: "500",
  },

  // Image Styles
  imageSectionContainer: {
    marginTop: 14,
    marginBottom: 14,
  },
  imageLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.textDark,
    marginBottom: 10,
  },
  imagePickerBtn: {
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: "dashed",
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
    backgroundColor: "rgba(43, 122, 11, 0.05)",
  },
  imagePickerText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.primary,
  },
  imagePreviewContainer: {
    marginTop: 12,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: Colors.border,
  },
  imagePreview: {
    width: "100%",
    height: 180,
    borderRadius: 10,
  },
  removeImageBtn: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255, 107, 107, 0.15)",
    borderRadius: 8,
    alignItems: "center",
  },
  removeImageBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#FF6B6B",
  },
  itemImage: {
    width: "100%",
    height: 140,
    borderRadius: 10,
    marginBottom: 12,
  },
});
