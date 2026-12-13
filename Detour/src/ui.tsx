import React, { createContext, useContext, type ReactNode } from "react";
import {
  View,
  Pressable,
  Text,
  TextInput,
  Switch,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { X, type LucideIcon } from "lucide-react-native";
import { themeVariants } from "./palettes";
export const Colors = createContext(themeVariants.Sunflower.dark);
export const useC = () => useContext(Colors);
export const row = {
  flexDirection: "row",
  alignItems: "center",
  gap: 10,
} as const;
export const wrap = { ...row, flexWrap: "wrap", gap: 7 } as const;
export function T({
  children,
  size = 15,
  color,
  bold = false,
  center = false,
  cap = false,
}: {
  children: ReactNode;
  size?: number;
  color?: string;
  bold?: boolean;
  center?: boolean;
  cap?: boolean;
}) {
  const c = useC();
  return (
    <Text
      accessibilityRole={size >= 23 ? "header" : undefined}
      style={{
        color: color || c.ink,
        fontSize: cap ? 11 : size,
        lineHeight: cap ? 16 : Math.round(size * 1.32),
        fontWeight: bold || cap ? "700" : "400",
        letterSpacing: cap ? 1.6 : size >= 23 ? -0.8 : 0,
        textTransform: cap ? "uppercase" : "none",
        textAlign: center ? "center" : "left",
      }}
    >
      {children}
    </Text>
  );
}
export function B({
  label,
  go,
  icon: Icon,
  solid,
  selected,
  small,
  flex,
  hidden,
  flat,
  disabled,
}: {
  label: string;
  go: () => void;
  icon?: LucideIcon;
  solid?: boolean;
  selected?: boolean;
  small?: boolean;
  flex?: boolean;
  hidden?: boolean;
  flat?: boolean;
  disabled?: boolean;
}) {
  const c = useC(),
    fg = solid ? c.onPrimary : selected || flat ? c.green : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={go}
      style={({ pressed }) => ({
        ...row,
        justifyContent: "center",
        gap: 7,
        flex: flex ? 1 : undefined,
        maxWidth: "100%",
        minHeight: solid ? 54 : small ? 39 : 46,
        minWidth: hidden ? 44 : undefined,
        paddingHorizontal: hidden ? 7 : small ? 12 : 14,
        paddingVertical: 8,
        borderRadius: small ? 22 : 15,
        borderWidth: flat || solid ? 0 : 1,
        borderColor: selected ? c.green : c.line,
        backgroundColor: solid
          ? c.green
          : selected
            ? c.lime
            : flat
              ? "transparent"
              : c.white,
        opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        transform: [{ scale: pressed ? 0.975 : 1 }],
      })}
    >
      {Icon && (
        <Icon
          size={solid || hidden ? 21 : small ? 15 : 18}
          color={fg}
          strokeWidth={2.1}
        />
      )}
      {!hidden && (
        <Text
          style={{
            fontSize: solid ? 17 : small ? 13 : 15,
            fontWeight: "700",
            color: fg,
            flexShrink: 1,
            textAlign: "center",
          }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
export function Card({
  children,
  go,
  tint = false,
  label,
}: {
  children: ReactNode;
  go?: () => void;
  tint?: boolean;
  label?: string;
}) {
  const c = useC();
  const style = {
    backgroundColor: tint ? c.secondaryContainer : c.white,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tint ? c.secondaryContainer : c.line,
    padding: 16,
    gap: 12,
  };
  return go ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ ...style, opacity: pressed ? 0.75 : 1 })}
      onPress={go}
    >
      {children}
    </Pressable>
  ) : (
    <View style={style}>{children}</View>
  );
}
export function Field({
  label,
  value,
  change,
  multi = false,
  max = 120,
}: {
  label: string;
  value: string;
  change: (v: string) => void;
  multi?: boolean;
  max?: number;
}) {
  const c = useC();
  return (
    <TextInput
      accessibilityLabel={label}
      placeholder={label}
      placeholderTextColor={c.muted}
      value={value}
      onChangeText={change}
      multiline={multi}
      maxLength={max}
      style={{
        padding: 13,
        fontSize: 16,
        minHeight: multi ? 96 : 46,
        borderRadius: 14,
        borderColor: c.line,
        borderWidth: 1,
        backgroundColor: c.white,
        color: c.ink,
        textAlignVertical: "top",
      }}
    />
  );
}
export function Toggle({
  label,
  value,
  change,
}: {
  label: string;
  value: boolean;
  change: (v: boolean) => void;
}) {
  const c = useC();
  return (
    <View style={{ ...row, minHeight: 42 }}>
      <View style={{ flex: 1 }}>
        <T bold>{label}</T>
      </View>
      <Switch
        accessibilityLabel={label}
        trackColor={{ true: c.green, false: c.line }}
        value={value}
        onValueChange={change}
      />
    </View>
  );
}
export function Choices({
  values,
  value,
  change,
}: {
  values: string[];
  value: string;
  change: (v: string) => void;
}) {
  return (
    <View style={wrap}>
      {values.map((x) => (
        <B
          key={x}
          small
          label={x}
          selected={x === value}
          go={() => change(x)}
        />
      ))}
    </View>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const c = useC();
  return (
    <Modal transparent visible animationType="none" onRequestClose={close}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{
          flex: 1,
          backgroundColor: "#090812ac",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <Pressable
          accessible={false}
          onPress={close}
          style={{ position: "absolute", inset: 0 }}
        />
        <View
          accessibilityViewIsModal
          style={{
            width: "100%",
            maxWidth: 620,
            maxHeight: "92%",
            backgroundColor: c.bg,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
          }}
        >
          <View style={{ ...row, padding: 18 }}>
            <View style={{ flex: 1 }}>
              <T bold size={23}>
                {title}
              </T>
            </View>
            <B hidden icon={X} label="Close" go={close} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              gap: 14,
              paddingHorizontal: 18,
              paddingBottom: 54,
            }}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
