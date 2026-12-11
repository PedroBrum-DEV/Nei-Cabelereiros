import React, { createContext, useContext, useEffect, useRef } from 'react';
import { Animated, Easing, Linking, Platform, useWindowDimensions } from 'react-native';

export const NATIVE = Platform.OS !== 'web';
export const abrir = (url) => url && Linking.openURL(url);
export const AgendarCtx = createContext(() => {});
export const useAgendar = () => useContext(AgendarCtx);

/* ---------- Revelar ao rolar ---------- */
export const RevealCtx = createContext(null);

export function Reveal({ children, delay = 0, style }) {
  const ctx = useContext(RevealCtx);
  const ref = useRef(null);
  const anim = useRef(new Animated.Value(0)).current;
  const { height } = useWindowDimensions();

  useEffect(() => {
    let visto = false;
    const checar = () => {
      if (visto || !ref.current) return;
      ref.current.measureInWindow((x, y) => {
        if (!visto && y < height * 0.92) {
          visto = true;
          Animated.timing(anim, {
            toValue: 1,
            duration: 700,
            delay,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: NATIVE,
          }).start();
          ctx.remover(checar);
        }
      });
    };
    ctx.adicionar(checar);
    const t = setTimeout(checar, ctx.atraso ?? 150);
    return () => {
      clearTimeout(t);
      ctx.remover(checar);
    };
  }, [height]);

  return (
    <Animated.View
      ref={ref}
      style={[
        style,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
