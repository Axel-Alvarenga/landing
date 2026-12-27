"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { resizeImage } from "@/lib/resizeImage";
import type { ToastType } from "./useToast";

type ShowToast = (message: string, type?: ToastType) => void;

export interface StoreProfileForm {
  name: string;
  category: string;
  whatsapp: string;
  description: string;
  address: string;
  mapsUrl: string;
  businessHours: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  offersDelivery: boolean;
  offersPickup: boolean;
  deliveryCost: string;
  deliveryNote: string;
  bankDetails: string;
}

interface UseStoreSettingsArgs {
  store: any;
  setStore: React.Dispatch<React.SetStateAction<any>>;
  showToast: ShowToast;
}

export function useStoreSettings({ store, setStore, showToast }: UseStoreSettingsArgs) {
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);

  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);

  const [selectedTemplate, setSelectedTemplate] = useState<string>(store?.template || "");
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState<StoreProfileForm>({
    name: "",
    category: "",
    whatsapp: "",
    description: "",
    address: "",
    mapsUrl: "",
    businessHours: "",
    instagram: "",
    tiktok: "",
    facebook: "",
    offersDelivery: true,
    offersPickup: true,
    deliveryCost: "",
    deliveryNote: "",
    bankDetails: "",
  });

  useEffect(() => {
    if (!store) return;
    setSelectedTemplate(store.template || "");
    setProfileForm({
      name: store.name || "",
      category: store.category || "",
      whatsapp: store.whatsapp || "",
      description: store.description || "",
      address: store.address || "",
      mapsUrl: store.mapsUrl || "",
      businessHours: store.businessHours || "",
      instagram: store.instagram || "",
      tiktok: store.tiktok || "",
      facebook: store.facebook || "",
      offersDelivery: store.offersDelivery ?? true,
      offersPickup: store.offersPickup ?? true,
      deliveryCost:
        store.deliveryCost !== null && store.deliveryCost !== undefined
          ? String(store.deliveryCost)
          : "",
      deliveryNote: store.deliveryNote || "",
      bankDetails: store.bankDetails || "",
    });
  }, [store?.id]);

  const putStore = async (payload: Record<string, unknown>) => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      showToast("Tu sesión expiró. Volvé a iniciar sesión.", "error");
      return null;
    }

    const res = await fetch(`/api/stores/${store.slug}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => null);
      throw new Error(errorData?.error || "Error al guardar los cambios");
    }

    return await res.json();
  };

  const handleUploadLogo = async () => {
    if (!logoFile || !store) return;
    setIsUploadingLogo(true);

    try {
      const resizedBlob = await resizeImage(logoFile, 500, 500);
      const filePath = `${store.id}/logo-${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, resizedBlob, { contentType: "image/jpeg" });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(filePath);

      const updatedStore = await putStore({ logoUrl: publicUrl });
      if (!updatedStore) return;

      setStore((prev: any) => ({ ...prev, ...updatedStore }));
      setLogoFile(null);
      showToast("Logo actualizado correctamente");
    } catch (error) {
      console.error(error);
      showToast("Error al subir el logo", "error");
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleUploadBanner = async () => {
    if (!bannerFile || !store) return;
    setIsUploadingBanner(true);

    try {
      const resizedBlob = await resizeImage(bannerFile, 1200, 400);
      const filePath = `${store.id}/banner-${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, resizedBlob, { contentType: "image/jpeg" });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(filePath);

      const updatedStore = await putStore({ bannerUrl: publicUrl });
      if (!updatedStore) return;

      setStore((prev: any) => ({ ...prev, ...updatedStore }));
      setBannerFile(null);
      showToast("Portada actualizada correctamente");
    } catch (error) {
      console.error(error);
      showToast("Error al subir la portada", "error");
    } finally {
      setIsUploadingBanner(false);
    }
  };

  const handleRemoveBanner = async () => {
    if (!store) return;
    setIsUploadingBanner(true);

    try {
      const updatedStore = await putStore({ bannerUrl: null });
      if (!updatedStore) return;

      setStore((prev: any) => ({ ...prev, ...updatedStore }));
      setBannerFile(null);
      showToast("Portada eliminada");
    } catch (error) {
      console.error(error);
      showToast("Error al eliminar la portada", "error");
    } finally {
      setIsUploadingBanner(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!store) return;
    setIsSavingProfile(true);

    try {
      const updatedStore = await putStore({
        name: profileForm.name,
        category: profileForm.category,
        whatsapp: profileForm.whatsapp,
        description: profileForm.description,
        address: profileForm.address,
        mapsUrl: profileForm.mapsUrl,
        businessHours: profileForm.businessHours,
        instagram: profileForm.instagram,
        tiktok: profileForm.tiktok,
        facebook: profileForm.facebook,
        offersDelivery: profileForm.offersDelivery,
        offersPickup: profileForm.offersPickup,
        deliveryCost: profileForm.deliveryCost === "" ? null : Number(profileForm.deliveryCost),
        deliveryNote: profileForm.deliveryNote,
        bankDetails: profileForm.bankDetails,
      });
      if (!updatedStore) return;

      setStore((prev: any) => ({ ...prev, ...updatedStore }));
      showToast("Perfil de la tienda guardado");
    } catch (error) {
      console.error(error);
      showToast(
        error instanceof Error ? error.message : "Error al guardar el perfil",
        "error"
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleApplyTemplate = async () => {
    if (!previewTemplate || !store) return;
    setIsSavingTemplate(true);

    try {
      const updatedStore = await putStore({ template: previewTemplate.id });
      if (!updatedStore) return;

      setStore((prev: any) => ({ ...prev, ...updatedStore }));
      setSelectedTemplate(updatedStore.template);
      setPreviewTemplate(null);
      showToast("Diseño aplicado correctamente");
    } catch (error) {
      console.error(error);
      showToast("Error al aplicar el diseño", "error");
    } finally {
      setIsSavingTemplate(false);
    }
  };

  return {
    logoFile,
    setLogoFile,
    isUploadingLogo,
    handleUploadLogo,
    bannerFile,
    setBannerFile,
    isUploadingBanner,
    handleUploadBanner,
    handleRemoveBanner,
    profileForm,
    setProfileForm,
    isSavingProfile,
    handleSaveProfile,
    selectedTemplate,
    setSelectedTemplate,
    previewTemplate,
    setPreviewTemplate,
    isSavingTemplate,
    handleApplyTemplate,
  };
}
