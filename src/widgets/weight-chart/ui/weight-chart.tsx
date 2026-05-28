import { View, Text, StyleSheet, LayoutChangeEvent } from 'react-native';
import { JSX, useState } from 'react';
import { useUnit } from 'effector-react';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';

import { Card } from '@app/shared/ui';
import { useTheme } from '@app/shared/theme';
import { formatShortDate } from '@app/shared/lib';
import { $weightSeries, type WeightPoint } from '@app/entities/nutrition-day';

export type WeightPeriod = 'week' | 'month' | 'all';

type WeightChartProps = {
  period: WeightPeriod;
};

const filterByPeriod = (series: WeightPoint[], period: WeightPeriod): WeightPoint[] => {
  if (period === 'all' || series.length === 0) {
    return series;
  }
  const days = period === 'week' ? 7 : 30;
  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  const cutoff = since.toISOString().slice(0, 10);
  return series.filter((p) => p.date >= cutoff);
};

const PADDING_X = 36;
const PADDING_Y = 24;
const CHART_HEIGHT = 200;

export const WeightChart = ({ period }: WeightChartProps): JSX.Element => {
  const { colors } = useTheme();
  const { series } = useUnit({ series: $weightSeries });
  const [width, setWidth] = useState<number>(0);

  const filtered = filterByPeriod(series, period);

  const onLayout = (e: LayoutChangeEvent): void => {
    setWidth(e.nativeEvent.layout.width);
  };

  if (filtered.length < 2) {
    return (
      <Card>
        <View onLayout={onLayout}>
          <Text style={[styles.empty, { color: colors.textSecondary }]}>
            Введи вес хотя бы за 2 разных дня, чтобы увидеть график.
          </Text>
        </View>
      </Card>
    );
  }

  const values = filtered.map((p) => p.weightKg);
  const min = Math.floor(Math.min(...values) - 1);
  const max = Math.ceil(Math.max(...values) + 1);
  const range = max - min || 1;

  const innerWidth = Math.max(0, width - PADDING_X * 2);
  const innerHeight = CHART_HEIGHT - PADDING_Y * 2;

  const xAt = (i: number): number => {
    if (filtered.length === 1) {
      return PADDING_X + innerWidth / 2;
    }
    return PADDING_X + (innerWidth * i) / (filtered.length - 1);
  };
  const yAt = (v: number): number => PADDING_Y + innerHeight * (1 - (v - min) / range);

  const points = filtered.map((p, i) => `${xAt(i)},${yAt(p.weightKg)}`).join(' ');
  const mid = (min + max) / 2;

  const firstDate = formatShortDate(filtered[0].date);
  const lastDate = formatShortDate(filtered[filtered.length - 1].date);
  const showMidLabel = width >= 280 && filtered.length >= 3;
  const midIdx = Math.floor(filtered.length / 2);
  const midDate = formatShortDate(filtered[midIdx].date);

  return (
    <Card>
      <View onLayout={onLayout}>
        {width > 0 ? (
          <Svg width={width} height={CHART_HEIGHT}>
            {/* grid lines */}
            <Line
              x1={PADDING_X}
              y1={yAt(max)}
              x2={width - PADDING_X}
              y2={yAt(max)}
              stroke={colors.border}
              strokeWidth={1}
            />
            <Line
              x1={PADDING_X}
              y1={yAt(mid)}
              x2={width - PADDING_X}
              y2={yAt(mid)}
              stroke={colors.border}
              strokeWidth={1}
              strokeDasharray="3,3"
            />
            <Line
              x1={PADDING_X}
              y1={yAt(min)}
              x2={width - PADDING_X}
              y2={yAt(min)}
              stroke={colors.border}
              strokeWidth={1}
            />

            {/* y labels */}
            <SvgText x={4} y={yAt(max) + 4} fontSize={11} fill={colors.textSecondary}>
              {max}
            </SvgText>
            <SvgText x={4} y={yAt(mid) + 4} fontSize={11} fill={colors.textSecondary}>
              {Math.round(mid)}
            </SvgText>
            <SvgText x={4} y={yAt(min) + 4} fontSize={11} fill={colors.textSecondary}>
              {min}
            </SvgText>

            {/* line */}
            <Polyline
              points={points}
              fill="none"
              stroke={colors.primary}
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
            />

            {/* points */}
            {filtered.map((p, i) => (
              <Circle key={p.date} cx={xAt(i)} cy={yAt(p.weightKg)} r={4} fill={colors.primary} />
            ))}

            {/* x labels */}
            <SvgText
              x={xAt(0)}
              y={CHART_HEIGHT - 4}
              fontSize={11}
              fill={colors.textSecondary}
              textAnchor="start"
            >
              {firstDate}
            </SvgText>
            {showMidLabel ? (
              <SvgText
                x={xAt(midIdx)}
                y={CHART_HEIGHT - 4}
                fontSize={11}
                fill={colors.textSecondary}
                textAnchor="middle"
              >
                {midDate}
              </SvgText>
            ) : null}
            <SvgText
              x={xAt(filtered.length - 1)}
              y={CHART_HEIGHT - 4}
              fontSize={11}
              fill={colors.textSecondary}
              textAnchor="end"
            >
              {lastDate}
            </SvgText>
          </Svg>
        ) : null}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  empty: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    paddingVertical: 24,
  },
});
