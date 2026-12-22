window.SEED = [
  {
    "title": "Online Moisture Detection in Stored Grain Using Near-Infrared Spectroscopy",
    "doi": "https://doi.org/10.3390/app16168021",
    "year": 2026,
    "authors": [
      "Lan Wu",
      "Longwu Liang"
    ],
    "journal": "Applied Sciences",
    "abstract": "Mobile near-infrared (NIR) detection of wheat moisture is susceptible to random noise, scattering effects, baseline variations, and local spectral misalignment under dynamic acquisition conditions. In this study, a mobile online NIR detection platform was developed to collect wheat spectra over 660–1080 nm. A total of 169 modeling samples were divided into a calibration set (118 samples) and a prediction set (51 samples), while 50 samples from a different source were used for external validation. Savitzky–Golay (SG) smoothing was used to suppress random noise, extended multiplicative scatter correction (EMSC) was applied to correct scattering effects and baseline variations, and correlation optimized warping (COW) was employed for wavelength alignment. CARS–VIP was subsequently used to select informative wavelength variables, and an RF model was developed for moisture prediction. Among the evaluated strategies, SG–EMSC–COW–CARS–VIP–RF achieved the best overall performance and outperformed the corresponding full-spectrum RF model. The optimal model retained 17 wavelength variables, accounting for 6.8% of the original 250 variables. It achieved an R2p of 0.9923, an RMSEp of 0.3678, and an MAEp of 0.2323 on the prediction set. For the external validation set, the corresponding R2, RMSE, and MAE values were 0.9803, 0.4428, and 0.3682, respectively. The proposed method effectively mitigated spectral interference and enhanced prediction stability, providing a technical basis for the online determination of moisture content in stored grain.",
    "id": "https://doi.org/10.3390/app16168021",
    "cn": "用近红外光谱在线检测储粮水分",
    "topic": "光谱检测",
    "art": "wheat",
    "gist": "不用把小麦磨碎，只要照一束光，就能从反射光里估算它含了多少水。",
    "points": [
      "移动检测时，探头晃动、谷粒散射和光谱错位都会干扰读数。研究者想知道，边移动边测，能不能依然测得准？",
      "先用 660–1080 nm 的光扫描小麦，再平滑噪声、校正散射、对齐波长。最后从 250 个波长里挑出 17 个，让随机森林综合这些信号来估算水分。",
      "在另外来源的 50 个样品上，模型的 R² 为 0.9803，RMSE 为 0.4428。前者反映预测对样本差异的解释程度，后者反映典型误差的大小。"
    ],
    "limit": "换成不同品种、温度或设备，误差还会一样小吗？摘要没有给出这些条件下的分组结果。",
    "lab": "spectra",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Rapid Classification of Wheat Grain Varieties Using Hyperspectral Imaging and Chemometrics",
    "doi": "https://doi.org/10.3390/app9194119",
    "year": 2019,
    "authors": [
      "Yidan Bao",
      "Chunxiao Mi",
      "Na Wu",
      "Fei Liu",
      "Yong He"
    ],
    "journal": "Applied Sciences",
    "abstract": "The classification of wheat grain varieties is of great value because its high purity is the yield and quality guarantee. In this study, hyperspectral imaging combined with the chemometric methods was applied to explore and implement the varieties classification of wheat seeds. The hyperspectral images of all the samples covering 874–1734 nm bands were collected. Exploratory analysis was first carried out while using principal component analysis (PCA) and linear discrimination analysis (LDA). Spectral preprocessing methods including standard normal variate (SNV), multiplicative scatter correction (MSC), and wavelet transform (WT) were introduced, and their effects on discriminant models were studied to eliminate the interference of instrumental and environmental factors. PCA loading, successive projections algorithm (SPA), and random frog (RF) were applied to extract feature wavelengths for redundancy elimination owing to the possibility of existing redundant spectral information. Classification models were developed based on full wavelengths and feature wavelengths using LDA, support vector machine (SVM), and extreme learning machine (ELM). This optimal model was finally utilized to generate visualization map to observe the classification performance intuitively. When comparing with other models, ELM based on full wavelengths achieved the best accuracy up to 91.3%. The overall results suggested that hyperspectral imaging was a potential tool for the rapid and accurate identification of wheat varieties, which could be conducted in large-scale seeds classification and quality detection in modern seed industry.",
    "id": "https://doi.org/10.3390/app9194119",
    "cn": "如何用高光谱图像区分小麦品种？",
    "topic": "高光谱成像",
    "art": "cube",
    "gist": "看起来差不多的麦粒，在不同波长的光照下会留下不同的“颜色指纹”。",
    "points": [
      "麦种纯度会影响后续种植，研究者希望用图像快速区分品种。",
      "采集 874–1734 nm 范围的图像，比较多种预处理、波长筛选和分类方法。每个像素都对应一条光谱。",
      "使用全部波长的极限学习机分类准确率最高，达到 91.3%。只挑少数波长在这组对比中并未胜出。"
    ],
    "limit": "分类准确率取决于数据划分和品种范围。换一批产地或年份，仍需要重新验证。",
    "lab": "spectra",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Two standard-free approaches to correct for external influences on near-infrared spectra to make models widely applicable",
    "doi": "https://doi.org/10.1016/j.postharvbio.2020.111326",
    "year": 2020,
    "authors": [
      "Puneet Mishra",
      "Jean‐Michel Roger",
      "Douglas Neil Rutledge",
      "Ernst J. Woltering"
    ],
    "journal": "Postharvest Biology and Technology",
    "abstract": "In near-infrared (NIR) spectroscopy of fresh fruit often the external influences due to differences in physical, chemical and environmental conditions lead to model failure. Correction methods are required where standard samples are measured covering all different conditions and then remodeling is performed. However, in the real-world, it is often difficult to measure standard samples. To deal with this, two different approaches to correct for external influences without standard sample measurements i.e., dynamic orthogonalization projection (DOP) and domain adaption (DA), are presented, and for the first time are applied to NIR spectroscopy of fresh fruit. Four different case studies, chosen based on their importance and their frequency of occurrences in the NIR spectroscopy domain, were used for the demonstration. The first case was an adaption to maintain the predictive performance of a model when used on a spectra from a second similar instrument. The second case was the correction of the temperature effects due to sensor heating. The third and fourth cases were about maintaining the model performance for multi-season fruit quality prediction models for mangos and for apples. In all of the cases, the aim was to solve the challenges without resorting to new measurement of standards. The results showed that for all the cases, both DOP and DA improved model performances. Up to 31% increase in R2p, and 98% and 66% reduction in prediction bias and root mean squared error (RMSE) of prediction were noted, respectively. The main benefit of the DOP and DA techniques in NIR spectroscopy is the limited need for standard measurements, providing general-purpose tools to complement the NIR spectroscopy and make the models scalable, transferable, and reusable.",
    "id": "https://doi.org/10.1016/j.postharvbio.2020.111326",
    "cn": "换台仪器，光谱模型还能用吗？",
    "topic": "模型迁移",
    "art": "wave",
    "gist": "仪器升温、换季都可能让光谱“跑偏”。研究者试着去掉这些变化，让原来的模型继续工作。",
    "points": [
      "若每次条件变化都重测一批标准样品，维护模型的成本很高。",
      "研究对比了动态正交投影和域适配，涉及仪器替换、传感器升温及芒果和苹果的跨季节预测。",
      "四类案例中两种方法均改善了表现。摘要报告的预测均方根误差降幅最高为 66%，这是各案例中的最大降幅。"
    ],
    "limit": "要确认具体改善幅度，应对照每个数据集的起始误差和测试条件。",
    "lab": "transfer",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Wheat Convective Drying: An Analytical Investigation via Galerkin-Based Integral Method",
    "doi": "https://doi.org/10.4028/www.scientific.net/ddf.365.82",
    "year": 2015,
    "authors": [
      "J.P.S. Santos",
      "Ivonete Batista dos Santos",
      "E.M.A. Pereira",
      "J.V. Silva",
      "Antônio Gilson Barbosa de Lima"
    ],
    "journal": "Defect and Diffusion Forum",
    "abstract": "This work aims to study convective drying of ellipsoidal solids. Aplication has been done to drying of wheat Kernel. Diffusion equation in cylindrical coordinates has been solved via Galerkin-based integral method considering convective boundary conditions and constant thermo-physical properties. Results of the temperature and moisture content are presented and compared with wheat experimental drying data at relative humidity 33.8 % and temperature 47.0°C. It was verified that heat transfer in the drying process occurs much faster than the mass transfer, thus providing a rapid heating of the product, which reduces grain quality.",
    "id": "https://doi.org/10.4028/www.scientific.net/ddf.365.82",
    "cn": "小麦干燥时，升温和失水谁更快？",
    "topic": "传热传质",
    "art": "heat",
    "gist": "小麦很快就会变热，里面的水却需要更长时间才能跑出来。",
    "points": [
      "只看表面温度容易误判干燥进度，研究者需要同时估算温度和含水率。",
      "把籽粒近似成椭球，假设物性恒定，求解带对流边界的扩散方程，并与 47 °C、相对湿度 33.8% 下的数据比较。",
      "研究报告传热速度明显快于传质速度。快速升温可能损伤品质，因此还要观察水分变化。"
    ],
    "limit": "工作台的扩散实验采用一维平板，用于理解时间尺度，几何与论文不同。",
    "lab": "diffusion",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Monte Carlo simulation for the light propagation in two-layered cylindrical biological tissues",
    "doi": "https://doi.org/10.1080/09500340601109289",
    "year": 2007,
    "authors": [
      "Lin Zhang",
      "Xinyu Wang",
      "Meixiu Sun",
      "Ying Chai",
      "Zhaofeng Hao",
      "Chunping Zhang"
    ],
    "journal": "Journal of Modern Optics",
    "abstract": "The direction cosine for expressing photon propagation in tubular tissue is given. The condition for the dispersed photons' reflection and refraction on the interface is analysed. A Monte Carlo simulation model for simulating light propagation in a two-layered cylindrical biological tissue is constructed. Using this model, we studied the absorbed photon distribution with different tissue parameters in the case of a circular flat beam injecting the tissue. Finally, the photon distribution in a two-layered blood vessel is given by a model constructed according to the reported tissue parameters of the human body.",
    "id": "https://doi.org/10.1080/09500340601109289",
    "cn": "用蒙特卡洛方法追踪双层组织中的光",
    "topic": "光子传输",
    "art": "photon",
    "gist": "把一束光拆成许多光包，逐个追踪它们在哪里转弯、被吸收或穿过界面。",
    "points": [
      "圆柱形组织的每一层都可能改变光的方向，直接计算能量落在哪里很困难。",
      "构建双层圆柱模型，处理界面反射与折射，再模拟一束平行光照入后的能量分布。",
      "作者分析了组织参数对吸收分布的影响，还给出双层血管的计算示例。摘要没有提供可用于复算的完整参数表。"
    ],
    "limit": "这是生物组织模型。用它学习追踪算法时，不能直接套用其中的组织参数解释小麦。",
    "lab": "photon",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Prediction of wheat gluten composition via near-infrared spectroscopy",
    "doi": "https://doi.org/10.1016/j.crfs.2023.100471",
    "year": 2023,
    "authors": [
      "Clemens Schuster",
      "Julien Huen",
      "Katharina Anne Scherf"
    ],
    "journal": "Current Research in Food Science",
    "abstract": "Gluten composition is an important quality parameter for wheat flour, because it is strongly correlated to baking quality. Wheat proteins are commonly extracted stepwise and analysed using RP-HPLC-UV to determine the gluten composition. This procedure is very time-consuming and labour-intensive. Therefore, a new, fast and easy method to quantitate gluten proteins was established using NIR spectroscopy (NIRS). PLS-regression models were calculated containing 207 samples for calibration and 169 for test set validation. Albumin/globulin (ALGL), gluten, gliadin and glutenin content was predicted with a root mean square error of prediction (RMSEP) of 2.01 mg/g, 6.09 mg/g, 4.25 mg/g and 3.50 mg/g, respectively. High-molecular-weight glutenin subunits (HMW-GS) and low-molecular-weight glutenin subunits (LMW-GS) were predicted with a RMSEP of 1.12 mg/g and 2.38 mg/g. The relative error was too high for ALGL, LMW-GS and HMW-GS, but that of gluten, gliadins and glutenins was in a range comparable to the reference method. Therefore, the new NIRS method can be used to estimate the gluten composition of wheat flour, including the gliadin/glutenin and the LMW-GS/HMW-GS ratio.",
    "id": "https://doi.org/10.1016/j.crfs.2023.100471",
    "cn": "近红外光能测出面粉里的面筋组成吗？",
    "topic": "光谱检测",
    "art": "wheat",
    "gist": "研究者用光谱快速估算面筋组成，有些蛋白测得比较准，有些仍需传统检测。",
    "points": [
      "面筋组成关系到烘焙品质，传统分离测定耗时。",
      "用 207 个样品校准偏最小二乘回归模型，再用 169 个测试样品分别评估不同蛋白。",
      "面筋预测的均方根误差为 6.09 mg/g。麦醇溶蛋白和麦谷蛋白等的相对误差接近参考法，部分亚基的相对误差仍过高。"
    ],
    "limit": "不同组分浓度不同，单看绝对误差无法判断哪种组分更容易测准。",
    "lab": "spectra",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Determining Weight and Moisture Properties of Sound and Fusarium‐Damaged Single Wheat Kernels by Near‐Infrared Spectroscopy",
    "doi": "https://doi.org/10.1094/cchem-04-10-0067",
    "year": 2011,
    "authors": [
      "Kamaranga H. S. Peiris",
      "Floyd E. Dowell"
    ],
    "journal": "Cereal Chemistry",
    "abstract": "Single kernel moisture content (MC) is important in the measurement of other quality traits in single kernels because many traits are expressed on a dry weight basis. MC also affects viability, storage quality, and price. Also, if near‐infrared (NIR) spectroscopy is used to measure grain traits, the influence of water must be accounted for because water is a strong absorber throughout the NIR region. The feasibility of measurement of MC, fresh weight, dry weight, and water mass of single wheat kernels with or without Fusarium damage was investigated using two wheat cultivars with three visually selected classes of kernels with Fusarium damage and a range of MC. Calibration models were developed either from all kernel classes or from only undamaged kernels of one cultivar that were then validated using all spectra of the other cultivar. A calibration model developed for MC when using all kernels from the wheat cultivar Jagalene had a coefficient of determination (R2) of 0.77 and standard error of cross validation (SECV) of 1.03%. This model predicted the MC of the wheat cultivar 2137 with R2 of 0.81 and a standard error of prediction (SEP) of 1.02% and RPD of 2.2. Calibration models developed using all kernels from both cultivars predicted MC, fresh weight, dry weight, or water mass in kernels better than models that used only undamaged kernels from both cultivars. Single kernel water mass was more accurately estimated using the actual fresh weight of kernels and MC predicted by calibrations that used all kernels or undamaged kernels. The necessity for evaluating and expressing constituent levels in single kernels on a mass/kernel basis rather than a percentage basis was elaborated. The need to overcome the effects of kernel size and water mass on single kernel spectra before using in calibration model development was also highlighted.",
    "id": "https://doi.org/10.1094/cchem-04-10-0067",
    "cn": "一粒受损小麦里有多少水？",
    "topic": "光谱检测",
    "art": "wheat",
    "gist": "把受损麦粒也放进训练样本，有助于模型面对真实收粮时碰到的复杂情况。",
    "points": [
      "含水率会影响籽粒品质和成分测量，受损情况又会改变光谱。",
      "用两个小麦品种和不同受损等级建模，将一个品种训练的模型拿到另一个品种验证。",
      "用 Jagalene 的全等级样本校准后，预测另一个品种的含水率时 R² 为 0.81，预测标准误为 1.02%。"
    ],
    "limit": "只有两个品种，是否适合更多小麦品种仍需独立验证。",
    "lab": "spectra",
    "source": "OpenAlex",
    "curated": true
  },
  {
    "title": "Fungal Detection in Wheat Using Near-Infrared Hyperspectral Imaging",
    "doi": "https://doi.org/10.13031/2013.24077",
    "year": 2007,
    "authors": [
      "Chandra Bhan Singh",
      "D. S. Jayas",
      "Jitendra Paliwal",
      "Noel D.G. White"
    ],
    "journal": "Transactions of the ASABE",
    "abstract": "Different species of fungi infect grain in the field and storage facilities. Contamination by fungi in grain is detected and quantified by traditional methods, such as microbial incubation and microscopic detection, which are subjective, labor intensive, and time consuming. An accurate and timely detection technique for fungal growth in grain is needed to prevent grain from spoiling and to reduce quality loss. In this study, the potential of near-infrared hyperspectral imaging to detect fungal infection in wheat was investigated. Wheat kernels infected with storage fungi, namely Penicillium spp., Aspergillus glaucus, and Aspergillus niger, were scanned using a hyperspectral imaging system, and a total of 20 image slices at evenly spaced wavelengths between 1000 to 1600 nm were acquired to form a hypercube. A multivariate image analysis (MIA) technique based on principal component analysis (PCA) was used to reduce the dimensionality of the image hypercubes. Two-class and four-class classification models were developed by applying k-means clustering and discriminant (linear, quadratic, and Mahalanobis) analyses. Two-class discriminant classification models gave maximum classification accuracy of 100%, and on average 97.8% infected kernels were correctly classified by the linear discriminant classifier. The four-class linear discriminant classifier correctly classified more than 95% of the kernels infected with Penicillium and 91.7% healthy kernels. However, the discriminant classifiers misclassified the kernels infected with A. niger and A. glaucus.",
    "id": "https://doi.org/10.13031/2013.24077",
    "cn": "从高光谱图像识别小麦霉变",
    "topic": "高光谱成像",
    "art": "cube",
    "gist": "用多种波长拍小麦，可以识别异常籽粒，但要进一步分清霉菌种类就更难。",
    "points": [
      "传统检测较费时，研究者希望从光谱图像中及时发现受影响的籽粒。",
      "将 20 个波段的图像压缩成少数综合特征，再比较二分类和四分类。",
      "线性判别模型平均正确识别 97.8% 的受感染籽粒，但两种曲霉之间仍有混淆。"
    ],
    "limit": "受感染样本的识别率不代表所有样品上的总体准确率。",
    "lab": "spectra",
    "source": "OpenAlex",
    "curated": true
  }
];
