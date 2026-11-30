---
slug: liang-hua-tou-zi
title: 量化投资与系统化交易
description: 拆解量化系统的模块结构、跨资产收益来源、股票多因子与系统化趋势两条主线，以及防止回测过拟合和应对执行摩擦的检验方法。
tags:
  - 金钱
  - 量化投资
  - 系统化交易
  - 因子投资
  - 风险管理
domain: 金钱
domains:
  - 金钱
mode: comparison
entry: 知道把几个技术指标写成代码并不算量化，想弄懂可统计检验的收益到底从哪来、回测为什么常在实盘失效，以及如何把信号变成可控风险的组合。
related:
  - ji-shu-fen-xi-jiao-yi
  - jia-zhi-tou-zi
  - gai-lv-feng-xian-yu-ce
  - shu-xue-si-wei
date: '2026-11-30'
books:
  - title: 打开量化投资的黑箱
    author: 里希·K.纳兰
    originalTitle: Inside the Black Box
    status: planned
    reading: start
    role: 量化系统全景拆解
    reason: 不用复杂公式拆解 Alpha 模型、风险模型、交易成本模型、组合构建与执行五大模块，讲清量化策略为何有效与为何失效。
  - title: 量化交易
    author: 欧内斯特·P.陈
    originalTitle: Quantitative Trading
    status: planned
    reading: start
    role: 个人实操与回测排雷
    reason: 面向个人和小团队拆解策略筛选、前视偏差、幸存者偏差、数据窥探、交易成本与凯利仓位，建立完整回测与实盘闭环。
  - title: 预期收益
    author: 安蒂·伊尔马宁
    originalTitle: Expected Returns
    status: planned
    reading: next
    role: 跨资产收益来源与风险溢价
    reason: 系统梳理价值、动量、套息、低波防御与流动性等长期收益来源，帮助区分有经济学依据的规律与纯历史拟合。
  - title: 因子投资：方法与实践
    author: 石川,刘洋溢,连祥斌
    status: planned
    reading: compare
    role: 股票横截面与多因子研究
    reason: 打通资产定价学术框架与 A 股实证，讲清横截面回归、Fama-MacBeth 检验、多因子合成与多重检验陷阱。
  - title: Systematic Trading
    author: 罗伯特·卡弗
    originalTitle: Systematic Trading
    status: planned
    reading: compare
    role: 跨资产系统化与风险预算
    reason: 展示前 AHL 基金经理的中低频交易架构，说明如何通过波动率目标、仓位缩放、多策略分散和成本约束放大弱信号的稳健性。
  - title: 金融机器学习的进展
    author: 马科斯·洛佩斯·德·普拉多
    originalTitle: Advances in Financial Machine Learning
    status: planned
    reading: next
    role: 金融数据特征与过拟合防线
    reason: 剖析金融时间序列的非平稳与标签重叠问题，提出信息驱动采样、三重障碍标注、隔离交叉验证及折减夏普比率等检验工具。
  - title: 交易与交易所
    author: 拉里·哈里斯
    originalTitle: Trading and Exchanges
    status: planned
    reading: optional
    role: 市场微观结构与执行成本
    reason: 拆解订单簿撮合、买卖价差、做市商与知情交易者博弈及市场冲击，解释高换手策略为何常在实盘折损于滑点。
  - title: 主动投资组合管理
    author: 理查德·C.格林诺德,罗纳德·N.卡恩
    originalTitle: Active Portfolio Management
    status: planned
    reading: reference
    role: Alpha 转化与组合优化原典
    reason: 确立信息系数、信息比率、主动管理基本定律与风险约束组合优化的数学语言，适合研究股票组合构建时深入查阅。
---
# 量化投资与系统化交易

把均线交叉或 MACD 写成自动下单脚本，离真正的量化投资还有很远的距离。量化关心的核心问题有三件：长期收益的统计来源是什么、历史回测里的漂亮曲线有多少是过拟合幻觉，以及微弱的预测信号怎样经过仓位与成本约束变成可实盘运行的组合。阅读这份书单只需具备基础概率统计与数据处理常识，通用编程与数理教材按实际项目补查即可。

先看清全貌，可以从《打开量化投资的黑箱》起步。纳兰避开繁复推导，把一台现代量化机器拆成 Alpha 模型、风险模型、交易成本模型、投资组合构建与交易执行五个部件，连带讲清数据清洗陷阱和“量化黑箱”在市场结构突变时为什么集体失灵。如果已经打算自己动手写回测，可以直接从《量化交易》切入：欧内斯特·陈用精炼篇幅走完策略构思、样本外验证、凯利公式资金管理到实盘落地的全过程，把前视偏差、幸存者偏差和漏算滑点这些新手最常踩的坑逐一标了出来。

## 先问收益从哪来，再决定走哪条路

回测跑出高夏普比率很容易，难的是回答“对手盘为什么愿意长期把钱输给你”。《预期收益》从跨资产实证出发，把价值、动量、套息（Carry）、低波防御与流动性溢价背后的经济学逻辑和拥挤风险摊在台面上；原书体量偏大，也可以先翻同作者更精炼的 *Investing Amid Low Expected Returns* 建立地图。

摸清收益来源后，中低频量化通常会分出两条主线，适合对照阅读：

- **股票横截面多因子**：《因子投资：方法与实践》把 Fama-French 资产定价框架、横截面回归、Fama-MacBeth 检验和多重检验问题落在 A 股数据上，能看到一个因子从提出假设、剥离风格暴露到检验衰减的严谨过程。
- **期货与跨资产时间序列**：*Systematic Trading* 走的是另一套思路——罗伯特·卡弗承认单个趋势或套息信号的预测力很弱，重点在于用波动率目标标准化仓位、限制换手成本并把低相关策略与多品种拼在一起，靠风险预算和分散化撑起长期收益曲线。

## 抵御过拟合、摩擦成本与组合优化

进入更复杂的统计建模或机器学习阶段，最大的敌人往往变成研究人员自己。《金融机器学习的进展》直击普通机器学习照搬到金融市场时的致命盲区：金融数据信噪比低、分布漂移且样本高度重叠，随机交叉验证极易泄漏未来信息。德·普拉多给出的三重障碍标注、清除重叠与隔离交叉验证（Purged & Embargoed CV）以及折减夏普比率，核心作用在于帮人证伪虚假策略。

策略从纸面走向实盘，还要跨过执行与组合两道门槛。如果涉及日内交易、高换手或流动性偏薄的合约，按需读《交易与交易所》能看懂订单簿撮合、买卖价差与市场冲击怎样吃掉理论收益；而在股票多因子方向需要把几十个预测信号合成受行业、换手和风险敞口约束的真实持仓时，《主动投资组合管理》提供了整个行业通用的数学语言，尤其是围绕信息系数、信息比率与策略广度的经典推导，值得当作案头原典长期查阅。
