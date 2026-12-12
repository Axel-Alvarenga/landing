"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useDialog } from "@/lib/dialog-context";
import type { ToastType } from "./useToast";

type ShowToast = (message: string, type?: ToastType) => void;

interface UseCustomFieldsArgs {
  store: any;
  customFields: any[];
  setCustomFields: React.Dispatch<React.SetStateAction<any[]>>;
  showToast: ShowToast;
}

const EMPTY_FIELD_FORM = {
  name: "",
  type: "SELECT",
  options: "",
  optionsList: [""],
  required: false,
  showInStore: true,
};

export function useCustomFields({
  store,
  customFields,
  setCustomFields,
  showToast,
}: UseCustomFieldsArgs) {
  const { showConfirm, showAlert } = useDialog();

  const [editingFieldId, setEditingFieldId] = useState<string | null>(null);
  const [fieldForm, setFieldForm] = useState<any>(EMPTY_FIELD_FORM);
  const [savingField, setSavingField] = useState(false);

  const resetFieldForm = () => {
    setEditingFieldId(null);
    setFieldForm(EMPTY_FIELD_FORM);
  };

  const handleSaveCustomField = async (e: React.FormEvent) => {
    e.preventDefault();

    if (savingField) return;

    if (!store) {
      showAlert("Error", "No se pudo identificar tu tienda.");
      return;
    }

    if (!fieldForm.name.trim()) {
      showAlert(
        "Nombre requerido",
        "Ingresá un nombre para el grupo o campo personalizado."
      );
      return;
    }

    const rawOptions: string[] = Array.isArray(fieldForm.optionsList)
      ? fieldForm.optionsList
      : typeof fieldForm.options === "string"
      ? fieldForm.options.split(",")
      : [];

    const options =
      fieldForm.type === "SELECT"
        ? rawOptions.map((option) => option.trim()).filter(Boolean)
        : [];

    if (fieldForm.type === "SELECT" && options.length === 0) {
      showAlert(
        "Faltan opciones",
        "Agregá al menos una opción para este grupo."
      );
      return;
    }

    setSavingField(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");
      }

      const isEditing = Boolean(editingFieldId);

      const res = await fetch(
        isEditing
          ? `/api/custom-fields/${editingFieldId}`
          : "/api/custom-fields",
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            ...(isEditing ? {} : { storeId: store.id }),
            name: fieldForm.name.trim(),
            type: fieldForm.type,
            options,
            required: fieldForm.required,
            showInStore: fieldForm.showInStore,
          }),
        }
      );

      const result = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(result?.error || "No se pudo guardar el campo.");
      }

      if (isEditing) {
        setCustomFields((previous) =>
          previous.map((field) => (field.id === result.id ? result : field))
        );
      } else {
        setCustomFields((previous) =>
          [...previous, result].sort((a, b) => a.sortOrder - b.sortOrder)
        );
      }

      resetFieldForm();

      showToast(
        isEditing
          ? "Grupo actualizado correctamente."
          : "Grupo creado correctamente.",
        "success"
      );
    } catch (error) {
      console.error("Error al guardar campo:", error);

      showAlert(
        "Error al guardar",
        error instanceof Error ? error.message : "Ocurrió un error inesperado."
      );
    } finally {
      setSavingField(false);
    }
  };

  // Actualización rápida de opciones (agregar/quitar una opción sin abrir todo el modal)
  const handleQuickUpdateOptions = async (
    field: any,
    nextOptions: string[]
  ): Promise<boolean> => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");
      }

      const res = await fetch(`/api/custom-fields/${field.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          name: field.name,
          type: field.type,
          options: nextOptions,
          required: Boolean(field.required),
          showInStore: Boolean(field.showInStore),
        }),
      });

      const result = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(result?.error || "No se pudo actualizar la opción.");
      }

      setCustomFields((previous) =>
        previous.map((item) => (item.id === result.id ? result : item))
      );
      showToast("Opciones actualizadas.", "success");
      return true;
    } catch (error) {
      showAlert(
        "Error al actualizar opciones",
        error instanceof Error ? error.message : "Ocurrió un error inesperado."
      );
      return false;
    }
  };

  const handleEditCustomField = (field: any) => {
    setEditingFieldId(field.id);
    const opts = Array.isArray(field.options) ? field.options : [];
    setFieldForm({
      name: field.name,
      type: field.type,
      options: opts.join(", "),
      optionsList: opts.length > 0 ? opts : [""],
      required: Boolean(field.required),
      showInStore: Boolean(field.showInStore),
    });
  };

  const handleDeleteCustomField = (
    id: string,
    onDeleted?: (id: string) => void
  ) => {
    showConfirm({
      title: "¿Eliminar grupo / campo?",
      message:
        "Si el campo tiene valores asignados en productos, el sistema no permitirá eliminarlo para evitar la pérdida de datos.",
      confirmText: "Sí, eliminar",
      cancelText: "Cancelar",
      onConfirm: async () => {
        try {
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (!session) {
            throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");
          }

          const res = await fetch(`/api/custom-fields/${id}`, {
            method: "DELETE",
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          });

          const result = await res.json().catch(() => null);

          if (!res.ok) {
            throw new Error(result?.error || "No se pudo eliminar el campo.");
          }

          setCustomFields((previous) =>
            previous.filter((field) => field.id !== id)
          );

          onDeleted?.(id);

          if (editingFieldId === id) {
            resetFieldForm();
          }

          showToast("Campo eliminado correctamente.", "success");
        } catch (error) {
          console.error("Error al eliminar campo:", error);

          showAlert(
            "No se pudo eliminar",
            error instanceof Error
              ? error.message
              : "Ocurrió un error inesperado."
          );
        }
      },
    });
  };

  return {
    editingFieldId,
    fieldForm,
    setFieldForm,
    savingField,
    resetFieldForm,
    handleSaveCustomField,
    handleQuickUpdateOptions,
    handleEditCustomField,
    handleDeleteCustomField,
  };
}