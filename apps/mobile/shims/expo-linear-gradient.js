// Web shim for expo-linear-gradient
import { View } from 'react-native';

export const LinearGradient = ({ colors, style, children, ...props }) => {
  // Use first color as background for web
  const backgroundColor = colors && colors.length > 0 ? colors[0] : 'transparent';
  return (
    <View style={[style, { backgroundColor }]} {...props}>
      {children}
    </View>
  );
};

export default { LinearGradient };
