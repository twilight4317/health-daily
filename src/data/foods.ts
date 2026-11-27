import type { Food, FoodCategory, Nutrients } from "../types";

function food(
  id: string,
  name: string,
  category: FoodCategory,
  emoji: string,
  servingLabel: string,
  servingGrams: number,
  nutrients: Nutrients,
  benefit: string,
  tags: string[],
  allergens: string[] = [],
  note?: string
): Food {
  return {
    id,
    name,
    category,
    emoji,
    servingLabel,
    servingGrams,
    nutrients,
    benefit,
    tags,
    allergens,
    note
  };
}

export const foodCategories: Array<{ id: FoodCategory | "all"; label: string }> = [
  { id: "all", label: "全部" },
  { id: "staple", label: "主食" },
  { id: "vegetable", label: "蔬菜" },
  { id: "fruit", label: "水果" },
  { id: "protein", label: "蛋白" },
  { id: "dairy-nut", label: "奶类坚果" },
  { id: "drink-other", label: "饮品其他" }
];

export const foods: Food[] = [
  food("rice", "米饭", "staple", "🍚", "1 小碗", 150, {
    energy: 116, protein: 2.6, carbs: 25.9, fat: 0.3, fiber: 0.3, iron: 0.3
  }, "提供日常活动所需的基础能量，适合作为正餐主食。", ["主食"]),
  food("brown-rice", "糙米饭", "staple", "🌾", "1 小碗", 150, {
    energy: 111, protein: 2.6, carbs: 23, fat: 0.9, fiber: 1.8, calcium: 10, iron: 0.7
  }, "保留更多谷物外层，膳食纤维比精白米饭更丰富。", ["主食", "全谷物"]),
  food("oats", "燕麦片", "staple", "🥣", "1 小碗", 40, {
    energy: 377, protein: 15, carbs: 66, fat: 6.7, fiber: 10.6, calcium: 54, iron: 4.7, zinc: 3.8
  }, "富含可溶性膳食纤维，适合加入早餐或搭配酸奶。", ["主食", "全谷物"], ["麸质"]),
  food("whole-wheat-bread", "全麦面包", "staple", "🍞", "2 片", 70, {
    energy: 246, protein: 10, carbs: 46, fat: 3.4, fiber: 7, calcium: 70, iron: 2.5
  }, "方便的全谷物选择，搭配蛋白质和蔬菜更完整。", ["主食", "全谷物"], ["麸质"]),
  food("mantou", "馒头", "staple", "⚪", "1 个", 100, {
    energy: 221, protein: 7, carbs: 47, fat: 1.1, fiber: 1.3, calcium: 38
  }, "容易搭配家常菜的谷类主食。", ["主食"], ["麸质"]),
  food("noodles", "面条", "staple", "🍜", "1 碗", 200, {
    energy: 110, protein: 3.6, carbs: 22.8, fat: 0.5, fiber: 1.1, calcium: 11
  }, "方便的主食，加入蛋、豆制品与蔬菜能提高一餐完整度。", ["主食"], ["麸质"]),
  food("sweet-potato", "红薯", "staple", "🍠", "1 个", 150, {
    energy: 86, protein: 1.6, carbs: 20.1, fat: 0.1, fiber: 3, calcium: 30, iron: 0.6, vitaminA: 709, vitaminC: 2.4
  }, "含膳食纤维和 β-胡萝卜素，可替换部分米面主食。", ["主食", "根茎"]),
  food("corn", "甜玉米", "staple", "🌽", "1 根", 120, {
    energy: 112, protein: 4, carbs: 22.8, fat: 1.2, fiber: 2.9, iron: 1.1, vitaminC: 8
  }, "兼具主食与蔬菜特点，适合增加咀嚼感和多样性。", ["主食", "粗粮"]),
  food("potato", "土豆", "staple", "🥔", "1 个", 150, {
    energy: 77, protein: 2, carbs: 17.5, fat: 0.1, fiber: 2.2, calcium: 12, iron: 0.8, vitaminC: 19.7
  }, "可作为主食替代，蒸煮比油炸更合适。", ["主食", "根茎"]),
  food("millet-porridge", "小米粥", "staple", "🥣", "1 碗", 250, {
    energy: 46, protein: 1.4, carbs: 8.8, fat: 0.7, fiber: 0.5, iron: 0.2
  }, "温和易入口的谷物主食，适合搭配蛋白质食物。", ["主食", "全谷物"]),
  food("quinoa", "藜麦", "staple", "🌾", "半碗熟重", 100, {
    energy: 120, protein: 4.4, carbs: 21.3, fat: 1.9, fiber: 2.8, calcium: 17, iron: 1.5, folate: 42
  }, "蛋白质与膳食纤维较丰富的杂粮选择。", ["主食", "全谷物", "豆类"]),
  food("yam", "山药", "staple", "🪵", "1 小段", 120, {
    energy: 57, protein: 1.9, carbs: 12.4, fat: 0.2, fiber: 0.8, calcium: 16, vitaminC: 5
  }, "口感软糯，可替代部分主食或加入汤菜。", ["主食", "根茎"]),
  food("buckwheat-noodles", "荞麦面", "staple", "🍜", "1 碗熟重", 200, {
    energy: 99, protein: 5.1, carbs: 21.4, fat: 0.1, fiber: 2.3, iron: 1.5, zinc: 1.2
  }, "杂粮面食选择，搭配蔬菜和蛋白质更均衡。", ["主食", "全谷物"], ["麸质"]),
  food("black-rice", "黑米饭", "staple", "🍙", "1 小碗", 150, {
    energy: 114, protein: 3.2, carbs: 23.8, fat: 0.6, fiber: 1.5, iron: 0.9, folate: 13
  }, "颜色较深的谷物主食，可和精白米搭配食用。", ["主食", "全谷物"]),

  food("broccoli", "西兰花", "vegetable", "🥦", "1 小碗", 120, {
    energy: 36, protein: 4.1, carbs: 4.3, fat: 0.6, fiber: 3.7, calcium: 67, iron: 1, vitaminC: 51, folate: 46
  }, "富含维生素 C、叶酸和多种植物化合物。", ["蔬菜", "深色蔬菜"]),
  food("spinach", "菠菜", "vegetable", "🥬", "1 小碗", 100, {
    energy: 28, protein: 2.6, carbs: 4.5, fat: 0.3, fiber: 1.7, calcium: 66, iron: 2.9, vitaminA: 487, vitaminC: 32, folate: 110
  }, "叶酸、维生素 K 和类胡萝卜素丰富的深色叶菜。", ["蔬菜", "深色蔬菜"], [], "草酸较高，焯水后食用更合适。"),
  food("bok-choy", "小油菜", "vegetable", "🥬", "1 小碗", 120, {
    energy: 15, protein: 1.5, carbs: 2.7, fat: 0.3, fiber: 1.1, calcium: 108, iron: 1, vitaminA: 103, vitaminC: 36
  }, "钙和维生素 C 较丰富的日常绿叶菜。", ["蔬菜", "深色蔬菜"]),
  food("lettuce", "生菜", "vegetable", "🥗", "1 大碗", 100, {
    energy: 15, protein: 1.4, carbs: 2.9, fat: 0.2, fiber: 1.3, calcium: 36, vitaminA: 370, vitaminC: 9
  }, "清爽低能量，适合增加一餐体积和蔬菜摄入。", ["蔬菜"]),
  food("tomato", "番茄", "vegetable", "🍅", "1 个", 150, {
    energy: 15, protein: 0.9, carbs: 3.3, fat: 0.2, fiber: 1.2, calcium: 10, iron: 0.4, vitaminA: 83, vitaminC: 14, folate: 15
  }, "含番茄红素与维生素 C，熟制后也可保留多种营养。", ["蔬菜"]),
  food("cucumber", "黄瓜", "vegetable", "🥒", "1 根", 180, {
    energy: 16, protein: 0.8, carbs: 3, fat: 0.2, fiber: 0.5, calcium: 24, vitaminC: 9
  }, "含水量高，适合做清爽配菜。", ["蔬菜"]),
  food("carrot", "胡萝卜", "vegetable", "🥕", "1 根", 100, {
    energy: 39, protein: 1, carbs: 8.8, fat: 0.2, fiber: 2.8, calcium: 32, iron: 1, vitaminA: 835, vitaminC: 6
  }, "β-胡萝卜素丰富，与少量油脂同食更利于吸收。", ["蔬菜", "根茎"]),
  food("pumpkin", "南瓜", "vegetable", "🎃", "1 小碗", 150, {
    energy: 23, protein: 0.7, carbs: 5.3, fat: 0.1, fiber: 0.8, calcium: 16, vitaminA: 426, vitaminC: 8
  }, "口感柔和，含 β-胡萝卜素，可加入主食或汤。", ["蔬菜", "根茎"]),
  food("shiitake", "香菇", "vegetable", "🍄", "1 小碗", 100, {
    energy: 26, protein: 2.2, carbs: 5.2, fat: 0.3, fiber: 3.3, calcium: 2, iron: 0.4, folate: 13
  }, "菌菇类能增加风味和食物多样性。", ["蔬菜", "菌菇"]),
  food("wood-ear", "木耳", "vegetable", "🍄", "半碗泡发", 80, {
    energy: 27, protein: 1.5, carbs: 6, fat: 0.2, fiber: 2.6, calcium: 34, iron: 5.5
  }, "含膳食纤维与铁，适合拌菜或炒菜。", ["蔬菜", "菌菇"]),
  food("cauliflower", "菜花", "vegetable", "🥦", "1 小碗", 120, {
    energy: 20, protein: 1.7, carbs: 4.2, fat: 0.2, fiber: 2.1, calcium: 18, vitaminC: 61, folate: 57
  }, "维生素 C 较丰富的浅色蔬菜。", ["蔬菜"]),
  food("bell-pepper", "彩椒", "vegetable", "🫑", "1 个", 120, {
    energy: 26, protein: 1, carbs: 6, fat: 0.2, fiber: 2.1, calcium: 10, vitaminA: 157, vitaminC: 128
  }, "维生素 C 含量突出，适合快炒或生食配色。", ["蔬菜"]),
  food("celery", "芹菜", "vegetable", "🌿", "1 小碗", 100, {
    energy: 17, protein: 0.8, carbs: 3.9, fat: 0.1, fiber: 1.6, calcium: 48, iron: 0.8, vitaminA: 57, vitaminC: 8
  }, "纤维感明显，适合搭配豆干、肉类或清炒。", ["蔬菜"]),
  food("purple-cabbage", "紫甘蓝", "vegetable", "🥬", "1 小碗", 100, {
    energy: 25, protein: 1.2, carbs: 6.2, fat: 0.2, fiber: 3, calcium: 31, iron: 0.6, vitaminC: 26
  }, "颜色来自花青素，适合做凉拌菜增加蔬菜多样性。", ["蔬菜", "深色蔬菜"]),
  food("lotus-root", "莲藕", "vegetable", "🪷", "1 小碗", 120, {
    energy: 47, protein: 1.3, carbs: 11.5, fat: 0.1, fiber: 2.2, calcium: 32, vitaminC: 44
  }, "含膳食纤维和维生素 C，可炖汤或清炒。", ["蔬菜", "根茎"]),
  food("seaweed", "紫菜", "vegetable", "🌊", "1 小把干重", 5, {
    energy: 250, protein: 26.7, carbs: 44.1, fat: 1.1, fiber: 21.6, calcium: 264, iron: 54.9, vitaminA: 228, vitaminC: 2
  }, "富含碘、铁和膳食纤维，少量加入汤中即可。", ["蔬菜", "海藻", "海鲜"], [], "碘含量高，甲状腺相关问题请遵医嘱。"),
  food("kelp", "海带", "vegetable", "🌊", "1 小碗", 100, {
    energy: 13, protein: 1.2, carbs: 2.1, fat: 0.1, fiber: 0.5, calcium: 46, iron: 0.9
  }, "常见的海藻类食物，可补充碘和膳食多样性。", ["蔬菜", "海藻", "海鲜"], [], "碘含量较高，不宜长期大量食用。"),
  food("eggplant", "茄子", "vegetable", "🍆", "1 小碗", 150, {
    energy: 23, protein: 1.1, carbs: 4.9, fat: 0.2, fiber: 3.4, calcium: 24, iron: 0.5
  }, "含膳食纤维，烹饪时注意减少吸油量。", ["蔬菜"]),
  food("chives", "韭菜", "vegetable", "🌿", "1 小把", 80, {
    energy: 25, protein: 2.4, carbs: 4.5, fat: 0.4, fiber: 1.4, calcium: 42, iron: 1.6, vitaminA: 235, vitaminC: 24
  }, "气味鲜明，可给蛋类、豆制品和主食增加蔬菜量。", ["蔬菜", "深色蔬菜"]),
  food("mushroom", "口蘑", "vegetable", "🍄", "1 小碗", 100, {
    energy: 24, protein: 2.7, carbs: 4.1, fat: 0.1, fiber: 2.1, calcium: 6, iron: 1.2, zinc: 0.9
  }, "低能量菌菇，适合增加一餐风味和体积。", ["蔬菜", "菌菇"]),

  food("apple", "苹果", "fruit", "🍎", "1 个", 180, {
    energy: 53, protein: 0.4, carbs: 13.7, fat: 0.2, fiber: 1.7, calcium: 4, iron: 0.2, vitaminC: 4
  }, "含果胶与多酚，适合作为加餐。", ["水果"]),
  food("banana", "香蕉", "fruit", "🍌", "1 根", 120, {
    energy: 93, protein: 1.4, carbs: 22, fat: 0.2, fiber: 1.2, calcium: 7, iron: 0.4, vitaminC: 8, folate: 20
  }, "碳水和钾较丰富，运动前后都很方便。", ["水果"]),
  food("orange", "橙子", "fruit", "🍊", "1 个", 180, {
    energy: 48, protein: 0.8, carbs: 11.1, fat: 0.2, fiber: 1.6, calcium: 39, vitaminC: 33, folate: 30
  }, "维生素 C 与水分丰富，直接吃比榨汁更有饱腹感。", ["水果"]),
  food("kiwi", "猕猴桃", "fruit", "🥝", "1 个", 100, {
    energy: 61, protein: 0.8, carbs: 14.5, fat: 0.6, fiber: 2.6, calcium: 27, iron: 0.3, vitaminC: 62, folate: 25
  }, "维生素 C 含量高的水果，也提供膳食纤维。", ["水果"]),
  food("blueberry", "蓝莓", "fruit", "🫐", "1 小碗", 100, {
    energy: 57, protein: 0.7, carbs: 14.5, fat: 0.3, fiber: 2.4, calcium: 6, vitaminC: 10
  }, "含花青素，适合搭配酸奶或燕麦。", ["水果"]),
  food("strawberry", "草莓", "fruit", "🍓", "1 小碗", 150, {
    energy: 32, protein: 0.7, carbs: 7, fat: 0.2, fiber: 1.8, calcium: 18, iron: 0.4, vitaminC: 47, folate: 24
  }, "低能量且维生素 C 丰富，适合做清爽加餐。", ["水果"]),
  food("pear", "梨", "fruit", "🍐", "1 个", 200, {
    energy: 51, protein: 0.3, carbs: 13.1, fat: 0.1, fiber: 2.6, calcium: 6, vitaminC: 6
  }, "水分和膳食纤维较丰富，口感清甜。", ["水果"]),
  food("grapes", "葡萄", "fruit", "🍇", "1 小串", 150, {
    energy: 45, protein: 0.4, carbs: 10.3, fat: 0.3, fiber: 0.4, calcium: 8, vitaminC: 4
  }, "方便的水果选择，注意一次份量即可。", ["水果"]),
  food("watermelon", "西瓜", "fruit", "🍉", "1 片", 200, {
    energy: 31, protein: 0.6, carbs: 7.5, fat: 0.1, fiber: 0.3, calcium: 6, vitaminA: 75, vitaminC: 6
  }, "含水量高，适合天气炎热时补充水分。", ["水果"]),
  food("avocado", "牛油果", "fruit", "🥑", "半个", 70, {
    energy: 160, protein: 2, carbs: 8.5, fat: 14.7, fiber: 6.7, calcium: 12, iron: 0.6, folate: 81
  }, "富含不饱和脂肪和膳食纤维，能量也较集中。", ["水果"]),
  food("mango", "芒果", "fruit", "🥭", "半个", 120, {
    energy: 35, protein: 0.6, carbs: 8.3, fat: 0.2, fiber: 1.3, calcium: 11, vitaminA: 150, vitaminC: 23
  }, "含 β-胡萝卜素和维生素 C，可作为甜味加餐。", ["水果"]),
  food("dragonfruit", "火龙果", "fruit", "🐉", "半个", 150, {
    energy: 55, protein: 1.1, carbs: 13.3, fat: 0.2, fiber: 1.6, calcium: 7, iron: 0.3, vitaminC: 3
  }, "含膳食纤维，颜色鲜艳适合搭配酸奶。", ["水果"]),

  food("egg", "鸡蛋", "protein", "🥚", "1 个", 50, {
    energy: 144, protein: 13.3, carbs: 2.8, fat: 8.8, calcium: 56, iron: 2, zinc: 1.1, vitaminA: 234, vitaminD: 2.2, vitaminB12: 1.1, folate: 47
  }, "优质蛋白与多种维生素的来源，做法以蒸煮更清淡。", ["蛋白质", "蛋类"], ["蛋类"]),
  food("chicken-breast", "鸡胸肉", "protein", "🍗", "1 块", 120, {
    energy: 133, protein: 24.6, carbs: 0.6, fat: 3.2, calcium: 9, iron: 0.7, zinc: 0.8, vitaminB12: 0.3
  }, "高蛋白、脂肪相对较低的肉类选择。", ["蛋白质", "肉类"], [], "充分加热至中心熟透。"),
  food("chicken-thigh", "去皮鸡腿肉", "protein", "🍗", "1 个", 100, {
    energy: 146, protein: 20, carbs: 0, fat: 7, iron: 1, zinc: 1.5, vitaminB12: 0.4
  }, "蛋白质丰富且口感更嫩，去皮后脂肪更适中。", ["蛋白质", "肉类"], [], "充分加热至中心熟透。"),
  food("lean-pork", "瘦猪肉", "protein", "🥩", "1 小份", 100, {
    energy: 143, protein: 20.3, carbs: 1.5, fat: 6.2, iron: 3, zinc: 3, vitaminB12: 0.6
  }, "含优质蛋白、铁和锌，搭配蔬菜更均衡。", ["蛋白质", "肉类"], [], "选择瘦肉并充分加热。"),
  food("beef", "瘦牛肉", "protein", "🥩", "1 小份", 100, {
    energy: 125, protein: 19.9, carbs: 2, fat: 4.2, iron: 3.3, zinc: 4.7, vitaminB12: 1.8
  }, "富含血红素铁、锌和维生素 B12。", ["蛋白质", "肉类"], [], "选择瘦肉并充分加热。"),
  food("salmon", "三文鱼", "protein", "🐟", "1 块", 100, {
    energy: 139, protein: 17.2, carbs: 0, fat: 7.8, calcium: 13, iron: 0.3, zinc: 0.4, vitaminD: 11, vitaminB12: 3.2, omega3: 2.3
  }, "Omega-3 与维生素 D 较丰富的鱼类。", ["蛋白质", "鱼类", "海鲜"], ["鱼类"], "选择正规来源并充分加热。"),
  food("cod", "鳕鱼", "protein", "🐟", "1 块", 120, {
    energy: 88, protein: 20.4, carbs: 0.5, fat: 0.5, calcium: 42, iron: 0.5, zinc: 0.5, vitaminB12: 1, omega3: 0.3
  }, "高蛋白、低脂肪的白肉鱼，适合清蒸。", ["蛋白质", "鱼类", "海鲜"], ["鱼类"]),
  food("shrimp", "虾", "protein", "🦐", "1 小碗", 100, {
    energy: 93, protein: 18.6, carbs: 2.8, fat: 0.8, calcium: 62, iron: 1.5, zinc: 1.4, vitaminB12: 1.1, omega3: 0.4
  }, "蛋白质、钙和锌较丰富的海鲜。", ["蛋白质", "海鲜"], ["甲壳类"]),
  food("tofu", "北豆腐", "protein", "⬜", "1 块", 150, {
    energy: 98, protein: 12.2, carbs: 1.5, fat: 4.8, fiber: 0.5, calcium: 138, iron: 1.5, zinc: 1.2, folate: 30
  }, "植物蛋白与钙的良好来源，适合家常菜。", ["蛋白质", "豆类"], ["大豆"]),
  food("soy-milk", "无糖豆浆", "protein", "🥛", "1 杯", 250, {
    energy: 31, protein: 3, carbs: 1.2, fat: 1.6, calcium: 10, iron: 0.5, folate: 18
  }, "方便的大豆制品，作为早餐或加餐饮品都不错。", ["蛋白质", "豆类"], ["大豆"]),
  food("edamame", "毛豆", "protein", "🫛", "1 小碗", 100, {
    energy: 131, protein: 13.1, carbs: 10.5, fat: 5, fiber: 4, calcium: 135, iron: 3.5, zinc: 1.7, vitaminC: 6, folate: 303
  }, "植物蛋白、膳食纤维与叶酸丰富的豆类。", ["蛋白质", "豆类"], ["大豆"]),
  food("chickpeas", "鹰嘴豆", "protein", "🫘", "半碗熟重", 100, {
    energy: 164, protein: 8.9, carbs: 27.4, fat: 2.6, fiber: 7.6, calcium: 49, iron: 2.9, zinc: 1.5, folate: 172
  }, "蛋白质、纤维和叶酸丰富的杂豆。", ["蛋白质", "豆类"]),
  food("tuna", "金枪鱼", "protein", "🐟", "1 小份", 100, {
    energy: 132, protein: 28, carbs: 0, fat: 1.3, iron: 1, zinc: 0.6, vitaminD: 1.7, vitaminB12: 2.5, omega3: 0.9
  }, "高蛋白鱼类，选择水浸或无额外调味的罐头更方便。", ["蛋白质", "鱼类", "海鲜"], ["鱼类"], "注意选择低钠产品。"),
  food("sea-bass", "鲈鱼", "protein", "🐟", "半条", 150, {
    energy: 105, protein: 18.6, carbs: 0, fat: 3.4, calcium: 138, iron: 2, zinc: 2.8, vitaminB12: 1.2, omega3: 0.4
  }, "肉质细嫩，提供蛋白质和多种矿物质。", ["蛋白质", "鱼类", "海鲜"], ["鱼类"]),
  food("duck-breast", "去皮鸭胸", "protein", "🦆", "1 小份", 100, {
    energy: 135, protein: 19.7, carbs: 0.5, fat: 5.1, iron: 2.3, zinc: 1.3, vitaminB12: 0.3
  }, "蛋白质和铁较丰富的禽肉，去皮后脂肪更适中。", ["蛋白质", "肉类"], [], "充分加热至中心熟透。"),
  food("pork-liver", "猪肝", "protein", "🥩", "1 小份", 50, {
    energy: 126, protein: 19.3, carbs: 5, fat: 3.5, iron: 22.6, zinc: 5.8, vitaminA: 4972, vitaminB12: 26, folate: 236
  }, "铁、维生素 A 和维生素 B12 含量很高。", ["蛋白质", "肉类"], [], "维生素 A 含量高，不宜频繁大量食用。"),

  food("milk", "纯牛奶", "dairy-nut", "🥛", "1 杯", 250, {
    energy: 65, protein: 3.3, carbs: 4.9, fat: 3.6, calcium: 120, zinc: 0.4, vitaminB12: 0.4
  }, "钙和优质蛋白的方便来源。", ["乳制品", "蛋白质"], ["乳制品"]),
  food("yogurt", "无糖酸奶", "dairy-nut", "🥣", "1 杯", 150, {
    energy: 72, protein: 3.5, carbs: 5, fat: 4, calcium: 118, zinc: 0.5, vitaminB12: 0.4
  }, "含蛋白质和钙，适合搭配水果或燕麦。", ["乳制品", "蛋白质"], ["乳制品"]),
  food("cheese", "原制奶酪", "dairy-nut", "🧀", "1 片", 20, {
    energy: 328, protein: 25, carbs: 3.5, fat: 23, calcium: 799, zinc: 3.1, vitaminB12: 1.5
  }, "钙和蛋白质密度高，同时脂肪和钠也较集中。", ["乳制品", "蛋白质"], ["乳制品"], "注意份量和钠含量。"),
  food("almond", "杏仁", "dairy-nut", "🌰", "1 小把", 20, {
    energy: 578, protein: 21.3, carbs: 19.7, fat: 50.6, fiber: 12.2, calcium: 264, iron: 3.7, zinc: 3.1, vitaminA: 3
  }, "富含不饱和脂肪、维生素 E 和膳食纤维。", ["坚果", "种子"], ["坚果"]),
  food("walnut", "核桃", "dairy-nut", "🌰", "3 个", 20, {
    energy: 646, protein: 14.9, carbs: 19.1, fat: 58.8, fiber: 9.5, calcium: 56, iron: 2.7, zinc: 2.2, omega3: 9.1
  }, "植物性 Omega-3 与不饱和脂肪的良好来源。", ["坚果", "种子"], ["坚果"]),
  food("peanut", "花生", "dairy-nut", "🥜", "1 小把", 20, {
    energy: 567, protein: 25.8, carbs: 16.1, fat: 49.2, fiber: 7.7, calcium: 92, iron: 4.6, zinc: 3.3, folate: 240
  }, "蛋白质、叶酸与不饱和脂肪较丰富。", ["坚果", "种子"], ["花生"]),
  food("cashew", "腰果", "dairy-nut", "🌰", "1 小把", 20, {
    energy: 553, protein: 18.2, carbs: 30.2, fat: 43.9, fiber: 3.3, calcium: 37, iron: 6.7, zinc: 5.8
  }, "含铁、锌和健康脂肪，原味少量食用更合适。", ["坚果", "种子"], ["坚果"]),
  food("sesame", "白芝麻", "dairy-nut", "⚪", "1 汤匙", 10, {
    energy: 573, protein: 17.7, carbs: 23.4, fat: 49.7, fiber: 11.8, calcium: 975, iron: 14.6, zinc: 7.8
  }, "钙、铁和锌密度高，少量点缀即可。", ["种子"], ["芝麻"]),
  food("pumpkin-seed", "南瓜籽", "dairy-nut", "🎃", "1 小把", 15, {
    energy: 559, protein: 30.2, carbs: 10.7, fat: 49, fiber: 6, calcium: 46, iron: 8.8, zinc: 7.8
  }, "蛋白质、铁、锌和镁较丰富的种子。", ["坚果", "种子"], ["种子"]),
  food("pistachio", "开心果", "dairy-nut", "🌰", "1 小把", 20, {
    energy: 560, protein: 20.2, carbs: 27.2, fat: 45.3, fiber: 10.6, calcium: 105, iron: 3.9, zinc: 2.2
  }, "含膳食纤维和不饱和脂肪，适合作为定量加餐。", ["坚果", "种子"], ["坚果"]),
  food("flaxseed", "亚麻籽", "dairy-nut", "🟤", "1 汤匙", 10, {
    energy: 450, protein: 18, carbs: 29, fat: 37, fiber: 27, calcium: 255, iron: 5.7, zinc: 4.3, omega3: 22.8
  }, "植物性 Omega-3 和膳食纤维丰富，可加入酸奶或燕麦。", ["种子"], ["种子"]),

  food("water", "白水", "drink-other", "💧", "1 杯", 250, {
    water: 100
  }, "最直接的补水方式，日常饮水应少量多次。", ["饮品"]),
  food("green-tea", "淡绿茶", "drink-other", "🍵", "1 杯", 250, {
    water: 99, energy: 1
  }, "含茶多酚的无糖饮品，晚间饮用需留意咖啡因。", ["饮品"]),
  food("black-coffee", "黑咖啡", "drink-other", "☕", "1 杯", 240, {
    water: 99, energy: 2
  }, "无糖黑咖啡可作为偶尔饮品，注意咖啡因摄入。", ["饮品"]),
  food("dark-chocolate", "黑巧克力", "drink-other", "🍫", "2 小块", 15, {
    energy: 598, protein: 7.8, carbs: 45.9, fat: 42.6, fiber: 10.9, calcium: 73, iron: 11.9, zinc: 3.3
  }, "含可可多酚，能量较高，适合小份慢吃。", ["零食"], ["乳制品"], "选择可可含量较高、添加糖较少的产品。"),
  food("olive-oil", "橄榄油", "drink-other", "🫒", "1 茶匙", 5, {
    energy: 884, fat: 100, vitaminA: 0
  }, "以不饱和脂肪为主的烹调油，仍需控制总量。", ["油脂"]),
  food("canola-oil", "菜籽油", "drink-other", "🟡", "1 茶匙", 5, {
    energy: 884, fat: 100, omega3: 9.1
  }, "常见烹调油，适合控制用量并与蒸煮方式搭配。", ["油脂"]),
  food("seaweed-sheet", "烤紫菜", "drink-other", "🌊", "1 小包", 5, {
    energy: 250, protein: 26.7, carbs: 44.1, fat: 1.1, fiber: 21.6, calcium: 264, iron: 54.9, vitaminA: 228
  }, "方便的海藻零食，能增加碘和矿物质来源。", ["零食", "海藻", "海鲜"], [], "注意选择低盐产品。"),
  food("honey", "蜂蜜", "drink-other", "🍯", "1 茶匙", 7, {
    energy: 321, protein: 0.4, carbs: 79.5, fat: 1.9, calcium: 14, iron: 0.4, vitaminC: 2.4
  }, "主要提供简单糖，适合少量调味而非大量摄入。", ["调味"]),
  food("tomato-juice", "番茄汁", "drink-other", "🍅", "1 杯", 250, {
    energy: 17, protein: 0.8, carbs: 3.5, fat: 0.1, fiber: 0.4, calcium: 10, vitaminA: 64, vitaminC: 18
  }, "补充部分蔬果营养，但仍应优先吃完整蔬菜。", ["饮品", "蔬菜"]),
  food("sports-drink", "低糖运动饮料", "drink-other", "🥤", "1 瓶", 300, {
    energy: 24, carbs: 6, water: 95
  }, "大量出汗时可补充水和电解质，日常不必替代白水。", ["饮品"], [], "注意糖与钠含量。")
];

export const foodById = new Map(foods.map((item) => [item.id, item]));
