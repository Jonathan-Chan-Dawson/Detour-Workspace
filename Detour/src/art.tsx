import Svg, { Circle, Path, Ellipse, Rect, G } from "react-native-svg";
import { View } from "react-native";
import {
  CloudRain,
  Coins,
  Clapperboard,
  GraduationCap,
  Heart,
  Moon,
  Trees,
  Timer,
  Zap,
  WandSparkles,
  Trophy,
  Sofa,
  RadioTower,
  Star,
  type LucideIcon,
} from "lucide-react-native";
import { decks } from "./decks";
export const icons: LucideIcon[] = [
  CloudRain,
  Coins,
  Clapperboard,
  GraduationCap,
  Heart,
  Moon,
  Trees,
  Timer,
  Zap,
  WandSparkles,
  Trophy,
  Sofa,
  RadioTower,
];
export const shades = [
  "#acbcff",
  "#aee3bc",
  "#ffac8f",
  "#ffc869",
  "#ffb4cc",
  "#cdbafa",
  "#aadeac",
  "#ffc18e",
  "#abd4fd",
  "#d9afff",
  "#ffda72",
  "#efae99",
  "#9fe3dd",
];
export function Stamp({ deck, size = 56 }: { deck: string; size?: number }) {
  const i = deck === "Beacon Classics" ? 12 : decks.indexOf(deck),
    Icon = icons[i] || Star,
    c = shades[i] || "#ffdb79";
  return (
    <View
      style={{
        width: size,
        height: size,
        justifyContent: "center",
        alignItems: "center",
        transform: [{ rotate: i % 2 ? "7deg" : "-7deg" }],
      }}
    >
      <Svg
        style={{ position: "absolute" }}
        width={size}
        height={size}
        viewBox="0 0 80 80"
      >
        {Array.from({ length: 18 }, (_, j) => (
          <Circle
            key={j}
            cx={40 + 31 * Math.cos((j * Math.PI) / 9)}
            cy={40 + 31 * Math.sin((j * Math.PI) / 9)}
            r="8"
            fill={c}
          />
        ))}
        <Circle
          cx="40"
          cy="40"
          r="33"
          fill={c}
          stroke="#282235"
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />
      </Svg>
      <View style={{ zIndex: 1 }}>
        <Icon size={size * 0.47} color="#282235" strokeWidth={2} />
      </View>
    </View>
  );
}
const star = "M0 -12 Q1 -2 10 0 Q1 1 0 12 Q-1 1 -10 0 Q-1 -2 0 -12";
export function MachineArt({
  color,
  accent,
}: {
  color: string;
  accent: string;
}) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 340 206">
      <G fill={color} opacity={0.15}>
        {[64, 81, 98].map((r) => (
          <Circle
            key={r}
            cx="170"
            cy="103"
            r={r}
            stroke={color}
            fill="none"
            strokeDasharray="2 6"
          />
        ))}
      </G>
      <Ellipse cx="170" cy="178" rx="52" ry="6" fill="#0d0e16" opacity={0.25} />
      <Path
        d="M75 100 C-9 181 184 185 285 89 C334 37 217 30 128 70"
        stroke={accent}
        strokeWidth="2.5"
        fill="none"
        strokeDasharray="5 6"
      />
      <G
        rotation="-16"
        origin="170,100"
        stroke="#292235"
        strokeLinejoin="round"
        strokeWidth="3"
      >
        <Path
          d="M105 68Q105 58 117 54L155 38Q166 34 180 39L226 58Q235 62 234 73L230 131Q230 138 219 143L178 161Q168 165 158 161L114 141Q105 137 105 126Z"
          fill="#ee923b"
        />
        <Path
          d="M105 68Q105 56 117 54L155 38Q166 34 180 39L226 58Q235 62 231 69L171 92L105 70Z"
          fill="#ffed9c"
        />
        <Path
          d="M105 68L171 92L170 163Q164 164 158 161L114 141Q105 137 105 126Z"
          fill="#ffd454"
        />
        <G fill="#292235" stroke="none">
          <Ellipse cx="143" cy="57" rx="8" ry="4" />
          <Ellipse cx="194" cy="68" rx="8" ry="4" />
          <Path d={star} transform="translate(137 114) scale(2.1 2.35)" />
          {[
            [186, 103],
            [215, 92],
            [186, 137],
            [215, 125],
            [201, 114],
          ].map(([x, y]) => (
            <Ellipse key={x + y} cx={x} cy={y} rx="5.7" ry="7.7" />
          ))}
        </G>
      </G>
      <Path
        d="M50 142 Q77 190 230 128"
        stroke={accent}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {[
        [75, 64, 1.3],
        [254, 32, 0.85],
        [266, 139, 1.3],
        [49, 118, 0.55],
        [293, 105, 0.56],
        [110, 26, 0.45],
        [211, 183, 0.48],
      ].map(([x, y, s], i) => (
        <Path
          key={x}
          d={star}
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
          fill={i % 2 ? accent : color}
        />
      ))}
      <G rotation="20" origin="285,62">
        <Circle cx="285" cy="62" r="10" fill={accent} />
        <Ellipse
          cx="285"
          cy="62"
          rx="19"
          ry="4"
          stroke={color}
          strokeWidth="2"
          fill="none"
        />
      </G>
      <Rect
        x="83"
        y="155"
        width="9"
        height="9"
        rotation="30"
        origin="87,160"
        rx="2"
        fill="#ff9469"
      />
    </Svg>
  );
}
