import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { DayStats } from '../types';
import { getLast52Weeks, getMonthLabel, getTodayString } from '../utils/dates';
import { Colors, Typography, Spacing } from '../utils/theme';

interface HeatmapProps {
  dayStats: DayStats[];
  onDayPress?: (date: string) => void;
}

const CELL_SIZE = 13;
const CELL_GAP = 3;
const DAY_LABELS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

const getHeatmapColor = (count: number): string => {
  if (count === 0) return Colors.heatmap0;
  if (count <= 2) return Colors.heatmap1;
  if (count <= 5) return Colors.heatmap2;
  if (count <= 8) return Colors.heatmap3;
  return Colors.heatmap4;
};

export const Heatmap: React.FC<HeatmapProps> = ({ dayStats, onDayPress }) => {
  const today = getTodayString();

  const statsMap = useMemo(() => {
    const map: Record<string, number> = {};
    dayStats.forEach((d) => {
      map[d.date] = d.tasksCompletedCount;
    });
    return map;
  }, [dayStats]);

  const allDates = useMemo(() => getLast52Weeks(), []);

  const columns: string[][] = useMemo(() => {
    const cols: string[][] = [];
    for (let i = 0; i < allDates.length; i += 7) {
      cols.push(allDates.slice(i, i + 7));
    }
    return cols;
  }, [allDates]);

  const monthLabels = useMemo(() => {
    const labels: { colIndex: number; label: string }[] = [];
    let lastMonth = '';
    columns.forEach((col, ci) => {
      if (col.length > 0) {
        const m = getMonthLabel(col[0]);
        if (m !== lastMonth) {
          labels.push({ colIndex: ci, label: m });
          lastMonth = m;
        }
      }
    });
    return labels;
  }, [columns]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.dayLabelColumn}>
          {DAY_LABELS.map((label, i) => (
            <Text key={i} style={styles.dayLabel}>
              {label}
            </Text>
          ))}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={{ height: 18, position: 'relative' }}>
              {monthLabels.map(({ colIndex, label }) => (
                <Text
                  key={label + colIndex}
                  style={[
                    styles.monthText,
                    {
                      position: 'absolute',
                      left: colIndex * (CELL_SIZE + CELL_GAP),
                    },
                  ]}
                >
                  {label}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {columns.map((col, ci) => (
                <View key={ci} style={styles.column}>
                  {col.map((date) => {
                    const count = statsMap[date] || 0;
                    return (
                      <TouchableOpacity
                        key={date}
                        onPress={() => onDayPress && onDayPress(date)}
                        activeOpacity={onDayPress ? 0.5 : 1}
                        disabled={!onDayPress}
                      >
                        <View
                          style={[
                            styles.cell,
                            { backgroundColor: getHeatmapColor(count) },
                            date === today && styles.todayCell,
                          ]}
                        />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>

      <View style={styles.legend}>
        <Text style={styles.legendLabel}>Less</Text>
        {[
          Colors.heatmap0,
          Colors.heatmap1,
          Colors.heatmap2,
          Colors.heatmap3,
          Colors.heatmap4,
        ].map((color, i) => (
          <View key={i} style={[styles.legendCell, { backgroundColor: color }]} />
        ))}
        <Text style={styles.legendLabel}>More</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { paddingVertical: Spacing.sm },
  row: { flexDirection: 'row' },
  dayLabelColumn: {
    width: 28,
    marginTop: 18,
    justifyContent: 'space-between',
    height: 7 * (CELL_SIZE + CELL_GAP) - CELL_GAP,
  },
  dayLabel: {
    ...Typography.tiny,
    color: Colors.textTertiary,
    height: CELL_SIZE,
    lineHeight: CELL_SIZE,
  },
  monthText: {
    ...Typography.tiny,
    color: Colors.textSecondary,
  },
  grid: { flexDirection: 'row', gap: CELL_GAP },
  column: { flexDirection: 'column', gap: CELL_GAP },
  cell: { width: CELL_SIZE, height: CELL_SIZE, borderRadius: 2.5 },
  todayCell: { borderWidth: 1.5, borderColor: Colors.primary },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: Spacing.sm,
    gap: 4,
  },
  legendCell: { width: 11, height: 11, borderRadius: 2 },
  legendLabel: { ...Typography.tiny, color: Colors.textTertiary },
});
