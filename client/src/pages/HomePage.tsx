// src/pages/HomePage.tsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { COLORS } from "../constants/colors";
import { vehicleService } from "../services/vehicleService";
import { Vehicle } from "../types/vehicle";
import { useAuthStore } from "../stores/authStore";

const BrokerIcon: React.FC<{ path: string }> = ({ path }) => (
  <div className="hidden md:flex flex-shrink-0 items-center justify-center w-16" aria-hidden="true">
    <svg viewBox="0 -960 960 960" className="w-9 h-9" fill="#8fa4b8">
      <path d={path} />
    </svg>
  </div>
);

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, userType } = useAuthStore();
  const [visibleSections, setVisibleSections] = useState<Set<string>>(new Set());
  const [recentVehicles, setRecentVehicles] = useState<Vehicle[]>([]);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
  const [vehiclesError, setVehiclesError] = useState(false);
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  useEffect(() => {
    // Intersection Observer for scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px',
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const sectionId = entry.target.getAttribute('data-section-id');
          if (sectionId) {
            setVisibleSections((prev) => new Set(prev).add(sectionId));
          }
        }
      });
    }, observerOptions);

    // Observe all sections
    const currentRefs = sectionRefs.current;
    Object.values(currentRefs).forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => {
      Object.values(currentRefs).forEach((ref) => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadRecentVehicles = async () => {
      setIsLoadingVehicles(true);
      setVehiclesError(false);
      try {
        const data = await vehicleService.getVehicles(undefined, { limit: 6 });
        if (!cancelled) {
          setRecentVehicles(data);
        }
      } catch (error) {
        console.error("Failed to load recent vehicles:", error);
        if (!cancelled) {
          setRecentVehicles([]);
          setVehiclesError(true);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingVehicles(false);
        }
      }
    };

    loadRecentVehicles();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFindListings = () => {
    navigate("/driver/dashboard");
  };

  const handleRegisterListing = () => {
    if (isAuthenticated && userType === "company") {
      navigate("/company/dashboard");
      return;
    }
    navigate("/signup?type=company");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      {/* Hero Section */}
      <section 
        className="relative text-white py-60 bg-cover bg-no-repeat overflow-hidden hero-background"
        style={{
          backgroundImage: `url(${process.env.PUBLIC_URL || ''}/truck-background.jpg)`,
          backgroundColor: '#1e3a8a', // fallback 배경색
        }}
      >
        {/* 남색 반투명 오버레이 */}
        <div 
          className="absolute inset-0 animate-fadeIn" 
          style={{
            background: "linear-gradient(180deg, rgba(0, 31, 63, 0.78) 0%, rgba(0, 31, 63, 0.62) 100%)",
          }}
        ></div>
        
        {/* 콘텐츠 */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 animate-fadeInUp leading-tight">
            <span className="inline-block">영업용 번호판,</span>{" "}
            <span className="inline-block">원하는 조건으로 찾아보세요.</span>
          </h2>
          <p className="text-xl md:text-2xl mb-8 text-gray-200 animate-fadeInUp stagger-1" style={{ animationDelay: '0.2s' }}>
            <span className="inline-block">지역별 매물 조회부터</span>{" "}
            <span className="inline-block">번호 제공 업체 연결까지</span>{" "}
            <span className="inline-block">한곳에서 확인하세요.</span>
          </p>
          <div
            className="flex flex-col sm:flex-row items-center justify-center gap-3 animate-fadeInUp"
            style={{
              animationDelay: '0.4s',
              opacity: 0,
              animationFillMode: 'forwards'
            }}
          >
            <button
              onClick={handleFindListings}
              className="w-full sm:w-auto px-8 py-3 bg-white rounded-lg font-semibold button-bounce"
              style={{ color: COLORS.navy.primary }}
            >
              번호판 매물 찾기
            </button>
            <button
              onClick={handleRegisterListing}
              className="w-full sm:w-auto px-8 py-3 bg-transparent border-2 border-white text-white rounded-lg font-semibold button-bounce"
            >
              회사 매물 등록하기
            </button>
          </div>
        </div>
      </section>

      {/* 최근 등록 매물 */}
      <section
        className="bg-gray-50 py-16"
        ref={(el) => { sectionRefs.current['listings'] = el; }}
        data-section-id="listings"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <h3
                className="text-3xl md:text-4xl font-bold mb-2"
                style={{ color: COLORS.navy.primary }}
              >
                최근 등록된 매물
              </h3>
              <p className="text-gray-600">
                번호 제공 회사가 등록한 매물을 바로 확인할 수 있습니다.
              </p>
            </div>
            <button
              onClick={handleFindListings}
              className="text-sm font-semibold hover:underline text-left"
              style={{ color: COLORS.navy.primary }}
            >
              전체 매물 보기
            </button>
          </div>

          {isLoadingVehicles ? (
            <div className="text-center py-12">
              <div
                className="inline-block animate-spin rounded-full h-12 w-12 border-b-2"
                style={{ borderColor: COLORS.navy.primary }}
              ></div>
            </div>
          ) : vehiclesError ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <p className="text-gray-500">매물을 불러오지 못했습니다. 잠시 후 다시 확인해주세요.</p>
            </div>
          ) : recentVehicles.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-12 text-center">
              <p className="text-gray-500">아직 등록된 매물이 없습니다.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentVehicles.map((vehicle) => (
                <article
                  key={vehicle.id}
                  className="bg-white rounded-lg shadow-md p-6 flex flex-col"
                >
                  <div className="flex justify-between items-start gap-3 mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">
                      {vehicle.vehicleNumber}
                    </h4>
                    <span
                      className="shrink-0 px-2 py-1 text-xs rounded"
                      style={{ backgroundColor: COLORS.navy.light, color: COLORS.navy.primary }}
                    >
                      {vehicle.region}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-2">
                    {vehicle.region} · {vehicle.vehicleType}
                    {vehicle.tonnage ? ` · ${vehicle.tonnage}` : ""}
                  </p>
                  <p className="text-sm text-gray-500 mb-6">
                    월 지입료 {vehicle.monthlyFee.toLocaleString()}원
                  </p>
                  <button
                    onClick={() => navigate(`/vehicle/${vehicle.id}`)}
                    className="mt-auto w-full py-2 text-white rounded-md transition font-medium"
                    style={{ backgroundColor: COLORS.navy.primary }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = COLORS.navy.hover)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = COLORS.navy.primary)}
                  >
                    상세 조건 확인
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 차량 번호 중개 소개 섹션 */}
      <section 
        className="text-white py-24"
        style={{ backgroundColor: COLORS.navy.primary }}
        ref={(el) => { sectionRefs.current['intro'] = el; }}
        data-section-id="intro"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 
            className={`text-3xl md:text-4xl font-bold mb-12 section-hidden ${visibleSections.has('intro') ? 'section-visible' : ''}`}
            style={{ color: 'white' }}
          >
            차량 번호 중개
          </h3>

          {/* Section 1 */}
          <div 
            className={`flex flex-row items-start md:items-center gap-4 md:gap-6 mb-8 pb-8 border-b border-white border-opacity-20 section-hidden ${visibleSections.has('intro') ? 'section-visible' : ''}`}
            style={{ transitionDelay: '0.1s' }}
          >
            <div className="flex-shrink-0">
              <div 
                className="w-12 h-12 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-xl md:text-3xl font-bold number-badge hover-lift"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                1
              </div>
            </div>
            <div className="flex-1">
              <p className="text-2xl md:text-3xl mb-3 leading-snug font-semibold">
                여러 회사의 등록 매물을 한곳에서 확인
              </p>
              <p className="text-sm md:text-base leading-relaxed text-gray-300">
                번호 제공 회사가 올린 매물을 회사마다 따로 찾지 않고, 넘버링크 목록에서 함께 볼 수 있습니다.
              </p>
            </div>
            <BrokerIcon path="M120-510v-330h330v330H120Zm0 390v-330h330v330H120Zm390-390v-330h330v330H510Zm0 390v-330h330v330H510ZM180-570h210v-210H180v210Zm390 0h210v-210H570v210Zm0 390h210v-210H570v210Zm-390 0h210v-210H180v210Zm390-390Zm0 180Zm-180 0Zm0-180Z" />
          </div>

          {/* Section 2 */}
          <div 
            className={`flex flex-row items-start md:items-center gap-4 md:gap-6 mb-8 pb-8 border-b border-white border-opacity-20 section-hidden ${visibleSections.has('intro') ? 'section-visible' : ''}`}
            style={{ transitionDelay: '0.2s' }}
          >
            <div className="flex-shrink-0">
              <div 
                className="w-12 h-12 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-xl md:text-3xl font-bold number-badge hover-lift"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                2
              </div>
            </div>
            <div className="flex-1">
              <p className="text-2xl md:text-3xl mb-3 leading-snug font-semibold">
                지역과 차량 조건에 따라 매물 비교
              </p>
              <p className="text-sm md:text-base leading-relaxed text-gray-300">
                지역, 차종, 월 지입료를 기준으로 조건을 좁혀 원하는 번호판을 비교할 수 있습니다.
              </p>
            </div>
            <BrokerIcon path="m317-160-42-42 121-121H80v-60h316L275-504l42-42 193 193-193 193Zm326-254L450-607l193-193 42 42-121 121h316v60H564l121 121-42 42Z" />
          </div>

          {/* Section 3 */}
          <div 
            className={`flex flex-row items-start md:items-center gap-4 md:gap-6 section-hidden ${visibleSections.has('intro') ? 'section-visible' : ''}`}
            style={{ transitionDelay: '0.3s' }}
          >
            <div className="flex-shrink-0">
              <div 
                className="w-12 h-12 md:w-24 md:h-24 rounded-lg flex items-center justify-center text-xl md:text-3xl font-bold number-badge hover-lift"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)' }}
              >
                3
              </div>
            </div>
            <div className="flex-1">
              <p className="text-2xl md:text-3xl mb-3 leading-snug font-semibold">
                번호 제공 회사에 직접 문의
              </p>
              <p className="text-sm md:text-base leading-relaxed text-gray-300">
                조건이 맞는 매물은 상세 화면에서 제공 회사 연락처를 확인하고, 로그인 후 직접 상담할 수 있습니다.
              </p>
            </div>
            <BrokerIcon path="M795-120q-116 0-236.5-56T335-335Q232-438 176-558.5T120-795q0-19.29 12.86-32.14Q145.71-840 165-840h140q14 0 24 10t14 25l26.93 125.64Q372-665 369.5-653.5t-10.73 19.73L259-533q26 44 55 82t64 72q37 38 78 69.5t86 55.5l95-98q10-11 23.15-15 13.15-4 25.85-2l119 26q15 4 25 16.04 10 12.05 10 26.96v135q0 19.29-12.86 32.14Q814.29-120 795-120ZM229-588l81-82-23-110H180q2 42 13.5 88.5T229-588Zm369 363q41 19 89 31t93 14v-107l-103-21-79 83ZM229-588Zm369 363Z" />
          </div>
        </div>
      </section>

      {/* 회사 소개 section*/}
      <section 
        className="bg-gray-100 text-gray-800 py-28"
        ref={(el) => { sectionRefs.current['company'] = el; }}
        data-section-id="company"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-start justify-between gap-6">
            <div 
              className={`flex-1 section-hidden ${visibleSections.has('company') ? 'section-visible' : ''}`}
              style={{ transitionDelay: '0.1s' }}
            >
              <p className="text-sm mb-2 text-gray-500">정보</p>
              <h3 className="text-3xl md:text-4xl font-bold mb-4" style={{ color: COLORS.navy.primary }}>
                회사 소개
              </h3>
              {/* <a
                href="https://jungbulogis.co.kr/"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 bg-white rounded-lg font-semibold button-bounce inline-block"
                style={{ color: COLORS.navy.primary }}
              >
                자세히 보기
              </a> */}
            </div>
            <div 
              className={`flex-1 md:pl-8 flex items-center section-hidden ${visibleSections.has('company') ? 'section-visible' : ''}`}
              style={{ transitionDelay: '0.2s' }}
            >
              <p className="text-lg leading-relaxed text-gray-700">
                에스에이치물류는 디지털 물류 비전기업으로서 영업용 번호 중개 사업의 파트너와 고객 모두의 이익을 최우선에 두고 해당 플랫폼을 개발하였습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section 
        className="bg-white py-16"
        ref={(el) => { sectionRefs.current['features'] = el; }}
        data-section-id="features"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 
            className={`text-3xl md:text-4xl font-bold mb-12 section-hidden ${visibleSections.has('features') ? 'section-visible' : ''}`}
            style={{ color: COLORS.navy.primary }}
          >
            서비스 안내
          </h3>
          <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white">
            <div 
              className={`hover-lift section-hidden ${visibleSections.has('features') ? 'section-visible' : ''}`}
              style={{ transitionDelay: '0.1s' }}
            >
              <div className="w-full h-64 mb-4 rounded-lg overflow-hidden">
                <img 
                  src={`${process.env.PUBLIC_URL || ''}/images/korean-commercial-plate.jpg`}
                  alt="화물차에 달린 서울 영업용 번호판"
                  className="w-full h-full object-cover object-center image-zoom"
                />
              </div>
            </div>
              <p className="text-gray-700 leading-relaxed">
                여러 회사의 번호판 매물을 한곳에서 비교하고, 조건이 맞으면 제공 회사에 직접 문의할 수 있습니다.
              </p>
            
            </div>
            <div className="bg-white">
              <div 
                className={`hover-lift section-hidden ${visibleSections.has('features') ? 'section-visible' : ''}`}
                style={{ transitionDelay: '0.2s' }}
              >
                <div className="w-full h-64 mb-4 rounded-lg overflow-hidden">
                  <img 
                    src={`${process.env.PUBLIC_URL || ''}/images/korean-freight-truck.jpg`}
                    alt="한국 도시 배경의 현대 화물 트럭"
                    className="w-full h-full object-cover object-center image-zoom"
                  />
                </div>
              </div>
                <p className="text-gray-700 leading-relaxed">
                  지역별 매물 매칭과 맞춤형 상담으로 속도와 만족도를 높입니다.
                </p>
                <p className="mt-2 text-xs text-gray-400">사진: Ki hoon, CC BY-SA 4.0</p>
              
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer 
        className="bg-gray-800 text-white py-8"
        ref={(el) => { sectionRefs.current['footer'] = el; }}
        data-section-id="footer"
      >
        <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 section-hidden ${visibleSections.has('footer') ? 'section-visible' : ''}`}>
          <div className="text-center mb-6">
            <h4 className="text-xl font-bold mb-4">CONTACT</h4>
            <div className="space-y-3">
              <p className="text-gray-300 flex items-center justify-center gap-2">
                <svg 
                  className="w-5 h-5" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" 
                  />
                </svg>
                <a href="tel:042-637-5555" className="hover:text-white transition">
                042-637-5555
                </a>
              </p>
              <p className="text-gray-300 flex items-center justify-center gap-2">
                <svg 
                  className="w-5 h-5" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" 
                  />
                </svg>
                <a href="mailto:jhshin@jungbulogis.co.kr" className="hover:text-white transition">
                  jhshin@jungbulogis.co.kr
                </a>
              </p>
            </div>
          </div>
          <div className="text-center pt-6 border-t border-gray-700">
            <p className="text-gray-400">&copy; 2025 에스에이치물류. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
