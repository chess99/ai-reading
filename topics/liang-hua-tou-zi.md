---
slug: liang-hua-tou-zi
title: 量化投资与系统化交易
description: 从一个收益假设走到可核对的回测，分读 A 股横截面选股和跨资产系统化持仓，再追查数据泄漏、换手和成交成本。
tags:
  - 金钱
  - 量化投资
  - 因子投资
  - 系统化交易
domain: 金钱
domains:
  - 金钱
mode: path
entry: 回测里排在前面的股票赚得更多，换一段时间或加上成交成本，优势就缩小了。该先查数据、信号、仓位，还是成交假设？
related:
  - ji-shu-fen-xi-jiao-yi
  - jia-zhi-tou-zi
  - gai-lv-feng-xian-yu-ce
date: '2026-12-01'
books:
  - title: 打开量化投资的黑箱
    author: 里什·纳兰
    originalTitle: Inside the Black Box
    status: in_library
    slug: da-kai-liang-hua-tou-zi-de-hei-xiang
    path: books/金钱投资/交易系统/里什·纳兰-打开量化投资的黑箱.md
    reading: start
    role: 研究流程全貌
    reason: 把预测、风险、交易成本、组合和执行分开，解释同一个信号在哪一步会变成不同的持仓。
  - title: 量化交易
    author: 欧内斯特·P.陈
    originalTitle: Quantitative Trading
    status: in_library
    slug: liang-hua-jiao-yi
    path: books/金钱投资/交易系统/欧内斯特·P.陈-量化交易.md
    reading: next
    role: 小团队回测与复现
    reason: 从一个可写成规则的设想开始，依次检查数据选择、前视偏差、成本和样本外表现。
  - title: 因子投资：方法与实践
    author: 石川,刘洋溢,连祥斌
    status: in_library
    slug: yin-zi-tou-zi
    path: "books/金钱投资/交易系统/石川,刘洋溢,连祥斌-因子投资.md"
    reading: compare
    role: A 股横截面检验
    reason: 在同一时点给股票排序，用分组收益和截面检验追问因子是否提供了已有风格之外的信息。
  - title: 系统化交易
    author: 罗伯特·卡佛
    originalTitle: Systematic Trading
    status: in_library
    slug: xi-tong-hua-jiao-yi
    path: books/金钱投资/交易系统/罗伯特·卡佛-系统化交易.md
    reading: compare
    role: 跨品种信号与风险预算
    reason: 将不同品种的预测和波动放到可比尺度，展示信号强弱、目标风险与相关性如何共同决定仓位。
  - title: 预期收益
    author: 安蒂·伊尔马宁
    originalTitle: Expected Returns
    status: in_library
    slug: yu-qi-shou-yi
    path: books/金钱投资/交易系统/安蒂·伊尔马宁-预期收益.md
    reading: reference
    role: 收益来源与历史条件
    reason: 按价值、动量、套息等问题查阅跨资产记录，辨别风险补偿、投资者行为和样本选择几种解释。
  - title: 金融机器学习
    author: 马科斯·洛佩斯·德普拉多
    originalTitle: Advances in Financial Machine Learning
    status: in_library
    slug: jin-rong-ji-qi-xue-xi
    path: books/金钱投资/交易系统/马科斯·洛佩斯·德普拉多-金融机器学习.md
    reading: optional
    role: 标签重叠与验证泄漏
    reason: 两个样本的标签共用一段未来行情时，说明训练与测试如何互相泄漏，以及怎样剔除重叠观察并留出间隔。
  - title: 交易与交易所
    author: 拉里·哈里斯
    originalTitle: Trading and Exchanges
    status: in_library
    slug: jiao-yi-yu-jiao-yi-suo
    path: books/金钱投资/交易系统/拉里·哈里斯-交易与交易所.md
    reading: reference
    role: 从报价到成交
    reason: 通过价差、订单选择和市场冲击解释，账面上很小的优势为何在高换手或低流动性市场难以兑现。
  - title: 主动投资组合管理
    author: 理查德·C.格林诺德,雷诺德·N.卡恩
    originalTitle: Active Portfolio Management
    status: in_library
    slug: zhu-dong-tou-zi-zu-he-guan-li
    path: "books/金钱投资/交易系统/理查德·C.格林诺德,雷诺德·N.卡恩-主动投资组合管理.md"
    reading: reference
    role: 相对基准的组合构建
    reason: 从预测质量、独立机会和跟踪风险入手，解释一组股票评分如何转化为相对基准的持仓偏离。
---
# 量化投资与系统化交易

回测曲线漂亮、实盘一跑就缩水，几乎是每个量化研究者都会踩的坑。初次进入这份书单，可以先走一条三步起步短线：《打开量化投资的黑箱》→《量化交易》→ 接着按问题二选一：想知道“同一天该持有哪些股票”，接《因子投资：方法与实践》；想知道“同一个品种今天该拿多少仓位”，接《系统化交易》。已经有回测经验的读者可以直接从第二本起步。

## 先查回测日期与幸存股票，再分流两条主线

起读《打开量化投资的黑箱》，把阿尔法预测、风险模型、交易成本、组合构建与订单执行五个模块拆开，看清同一个信号在哪一步会变成完全不同的持仓。接着用《量化交易》盯紧一个极易写错的经典案例——拿年报财务数字给股票排序：如果在报告期末就用上数月后才公告的数字，账面暴利首先暴露的是前视偏差；只有按真实公告可得日重做、把当时存在后来退市的股票一并留进样本、再扣掉换手与冲击成本，才值得讨论这个信号究竟抓到了什么。

跨过基础回测门槛后，两条分支各解一题：关心 A 股股票横截面选股，读《因子投资：方法与实践》，用分组收益与截面回归检验新因子有没有提供已有风格之外的增量信息；关心期货与跨资产择时仓位，读《系统化交易》，看清哪怕两个品种发出同样强的趋势信号，由于波动率与合约规模不同，最终应持有的合约数量依然不同。

## 按故障去翻的四本工具与进阶书

后四本书不必一口气通读，在研究撞到具体故障时按需打开最管用：
- 想知道价值、动量或套息收益究竟来自风险补偿还是行为偏差，查阅《预期收益》的跨资产长记录；
- 发现机器学习模型在验证集得分极高却在实盘失灵，怀疑训练与测试样本共用了一段未来行情标签，选读《金融机器学习》的去重与留白隔离方法；
- 按收盘价算能赚钱、换成真实可成交盘口报价优势就消失，查阅《交易与交易所》理解买卖价差与市场冲击；
- 个股打分明明有效、合成组合后却意外集中押在单一行业或风格上，查阅《主动投资组合管理》把预测质量、独立下注数与相对基准风险对齐。
